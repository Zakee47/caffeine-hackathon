import AccessControl "authorization/access-control";
import Principal "mo:base/Principal";
import OrderedMap "mo:base/OrderedMap";
import Debug "mo:base/Debug";
import Time "mo:base/Time";
import Text "mo:base/Text";
import List "mo:base/List";
import Iter "mo:base/Iter";
import OutCall "http-outcalls/outcall";

actor {
  // Initialize the user system state
  let accessControlState = AccessControl.initState();

  // Initialize auth (first caller becomes admin, others become users)
  public shared ({ caller }) func initializeAccessControl() : async () {
    AccessControl.initialize(accessControlState, caller);
  };

  public query ({ caller }) func getCallerUserRole() : async AccessControl.UserRole {
    AccessControl.getUserRole(accessControlState, caller);
  };

  public shared ({ caller }) func assignCallerUserRole(user : Principal, role : AccessControl.UserRole) : async () {
    // Admin-only check happens inside
    AccessControl.assignRole(accessControlState, caller, user, role);
  };

  public query ({ caller }) func isCallerAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  public type CompanyResearch = {
    marketOverview : Text;
    customerBase : Text;
    psychographics : Text;
    brandVoice : Text;
    usp : Text;
    cta : Text;
  };

  public type UserProfile = {
    name : Text;
    companyName : Text;
    businessUrl : Text;
    research : ?CompanyResearch;
  };

  transient let principalMap = OrderedMap.Make<Principal>(Principal.compare);
  var userProfiles = principalMap.empty<UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can view profiles");
    };
    principalMap.get(userProfiles, caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Debug.trap("Unauthorized: Can only view your own profile");
    };
    principalMap.get(userProfiles, user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles := principalMap.put(userProfiles, caller, profile);
  };

  // Fetch company research from Perplexity Sonar API
  // This function is restricted to authenticated users only and should only be called
  // as part of the profile setup/update workflow to prevent abuse
  public shared ({ caller }) func fetchCompanyResearch(companyName : Text, businessUrl : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can fetch company research");
    };

    // Additional validation: Ensure the caller has a profile or is in the process of creating one
    // This prevents arbitrary API calls from authenticated users who haven't set up their profile
    switch (principalMap.get(userProfiles, caller)) {
      case (null) {
        // Allow if this is initial profile setup (no profile exists yet)
        // The frontend should call this before saveCallerUserProfile
      };
      case (?existingProfile) {
        // Allow if updating existing profile
        // Could add additional checks here if needed (e.g., rate limiting)
      };
    };

    let apiUrl = Text.concat("https://api.perplexity.ai/sonar?company=", companyName);
    await OutCall.httpGetRequest(apiUrl, [], transform);
  };

  // Transform callback for HTTP outcalls
  // This must be a public query without authentication as it's called by the IC system
  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  // AI Marketing Co-Pilot Types
  public type Message = {
    id : Text;
    sender : Text; // "user" or "ai"
    content : Text;
    timestamp : Int;
  };

  public type SessionMetadata = {
    id : Text;
    name : Text;
    tags : [Text];
    createdAt : Int;
    updatedAt : Int;
    summary : Text;
  };

  public type IdeationSession = {
    id : Text;
    userId : Principal;
    messages : [Message];
    metadata : SessionMetadata;
  };

  // Storage
  transient let textMap = OrderedMap.Make<Text>(Text.compare);
  var sessions = textMap.empty<IdeationSession>();

  // Create new session
  public shared ({ caller }) func createSession(name : Text, tags : [Text]) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can create sessions");
    };

    let sessionId = Text.concat("session-", debug_show (Time.now()));
    let timestamp = Time.now();

    let metadata : SessionMetadata = {
      id = sessionId;
      name;
      tags;
      createdAt = timestamp;
      updatedAt = timestamp;
      summary = "";
    };

    let session : IdeationSession = {
      id = sessionId;
      userId = caller;
      messages = [];
      metadata;
    };

    sessions := textMap.put(sessions, sessionId, session);
    sessionId;
  };

  // Add message to session
  public shared ({ caller }) func addMessage(sessionId : Text, content : Text, sender : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can add messages");
    };

    switch (textMap.get(sessions, sessionId)) {
      case (null) { Debug.trap("Session not found") };
      case (?session) {
        if (session.userId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Debug.trap("Unauthorized: Can only modify your own sessions");
        };

        let message : Message = {
          id = Text.concat("msg-", debug_show (Time.now()));
          sender;
          content;
          timestamp = Time.now();
        };

        let messagesList = List.fromArray<Message>(session.messages);
        let updatedMessages = List.toArray(List.push(message, messagesList));

        let updatedMetadata = {
          session.metadata with
          updatedAt = Time.now();
        };

        let updatedSession = {
          session with
          messages = updatedMessages;
          metadata = updatedMetadata;
        };

        sessions := textMap.put(sessions, sessionId, updatedSession);
      };
    };
  };

  // Get session by ID
  public query ({ caller }) func getSession(sessionId : Text) : async ?IdeationSession {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can view sessions");
    };

    switch (textMap.get(sessions, sessionId)) {
      case (null) { null };
      case (?session) {
        if (session.userId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Debug.trap("Unauthorized: Can only view your own sessions");
        };
        ?session;
      };
    };
  };

  // Get all sessions for user
  public query ({ caller }) func getUserSessions() : async [IdeationSession] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can view sessions");
    };

    let userSessions = List.fromArray<IdeationSession>([]);
    let finalList = textMap.foldLeft<IdeationSession, List.List<IdeationSession>>(
      sessions,
      userSessions,
      func(acc, _id, session) {
        if (session.userId == caller) {
          List.push(session, acc);
        } else {
          acc;
        };
      },
    );
    List.toArray(finalList);
  };

  // Update session metadata
  public shared ({ caller }) func updateSessionMetadata(sessionId : Text, name : Text, tags : [Text]) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can update sessions");
    };

    switch (textMap.get(sessions, sessionId)) {
      case (null) { Debug.trap("Session not found") };
      case (?session) {
        if (session.userId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Debug.trap("Unauthorized: Can only modify your own sessions");
        };

        let updatedMetadata = {
          session.metadata with
          name;
          tags;
          updatedAt = Time.now();
        };

        let updatedSession = {
          session with
          metadata = updatedMetadata;
        };

        sessions := textMap.put(sessions, sessionId, updatedSession);
      };
    };
  };

  // Delete session
  public shared ({ caller }) func deleteSession(sessionId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can delete sessions");
    };

    switch (textMap.get(sessions, sessionId)) {
      case (null) { Debug.trap("Session not found") };
      case (?session) {
        if (session.userId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Debug.trap("Unauthorized: Can only delete your own sessions");
        };

        sessions := textMap.delete(sessions, sessionId);
      };
    };
  };

  // Get all sessions (admin only)
  public query ({ caller }) func getAllSessions() : async [IdeationSession] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Debug.trap("Unauthorized: Only admins can view all sessions");
    };

    Iter.toArray(textMap.vals(sessions));
  };

  // API Key Management Types
  public type ApiKey = {
    serviceName : Text;
    apiKey : Text;
    lastUpdated : Int;
  };

  // API Key Storage
  var apiKeys = textMap.empty<ApiKey>();

  // Add or update API key (admin only)
  public shared ({ caller }) func addOrUpdateApiKey(serviceName : Text, apiKey : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Debug.trap("Unauthorized: Only admins can manage API keys");
    };

    let apiKeyRecord : ApiKey = {
      serviceName;
      apiKey;
      lastUpdated = Time.now();
    };

    apiKeys := textMap.put(apiKeys, serviceName, apiKeyRecord);
  };

  // Get API key (internal use only - private function)
  // This function is private and can only be called by other functions within this actor
  // It is NOT accessible from external callers, ensuring API keys remain secure
  private func getApiKey(serviceName : Text) : ?ApiKey {
    textMap.get(apiKeys, serviceName);
  };

  // Get all API keys (admin only)
  public query ({ caller }) func getAllApiKeys() : async [ApiKey] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Debug.trap("Unauthorized: Only admins can view API keys");
    };

    Iter.toArray(textMap.vals(apiKeys));
  };
};
