import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile, IdeationSession, ApiKey } from '../backend';

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useFetchCompanyResearch() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async ({ companyName, businessUrl }: { companyName: string; businessUrl: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.fetchCompanyResearch(companyName, businessUrl);
    },
  });
}

export function useGetUserSessions() {
  const { actor, isFetching } = useActor();

  return useQuery<IdeationSession[]>({
    queryKey: ['userSessions'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserSessions();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetSession(sessionId: string | undefined) {
  const { actor, isFetching } = useActor();

  return useQuery<IdeationSession | null>({
    queryKey: ['session', sessionId],
    queryFn: async () => {
      if (!actor || !sessionId) return null;
      return actor.getSession(sessionId);
    },
    enabled: !!actor && !isFetching && !!sessionId,
  });
}

export function useCreateSession() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ name, tags }: { name: string; tags: string[] }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createSession(name, tags);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userSessions'] });
    },
  });
}

export function useAddMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ sessionId, content, sender }: { sessionId: string; content: string; sender: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addMessage(sessionId, content, sender);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['session', variables.sessionId] });
      queryClient.invalidateQueries({ queryKey: ['userSessions'] });
    },
  });
}

export function useUpdateSessionMetadata() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ sessionId, name, tags }: { sessionId: string; name: string; tags: string[] }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateSessionMetadata(sessionId, name, tags);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['session', variables.sessionId] });
      queryClient.invalidateQueries({ queryKey: ['userSessions'] });
    },
  });
}

export function useDeleteSession() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (sessionId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteSession(sessionId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userSessions'] });
    },
  });
}

// Admin check hook
export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

// API Key Management Hooks
export function useGetAllApiKeys() {
  const { actor, isFetching } = useActor();

  return useQuery<ApiKey[]>({
    queryKey: ['apiKeys'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllApiKeys();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddOrUpdateApiKey() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ serviceName, apiKey }: { serviceName: string; apiKey: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addOrUpdateApiKey(serviceName, apiKey);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['apiKeys'] });
    },
  });
}
