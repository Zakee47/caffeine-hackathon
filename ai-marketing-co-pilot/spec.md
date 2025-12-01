# AI Marketing Co Pilot

## Overview
An AI-powered web application that helps small and medium businesses generate marketing ideas through an interactive chatbot interface and manage their ideation sessions through a dashboard. The application includes an enhanced onboarding process that researches the user's company to provide personalized marketing insights, and secure API key management for administrators.

## Core Features

### Enhanced User Onboarding
- Profile setup requiring:
  - Company name (required field)
  - Business URL (required field)
- Automatic company research via Perplexity Sonar API integration
- Research generates comprehensive business intelligence including:
  - Market overview
  - Customer base analysis
  - Target audience pain points and aspirations (psychographics)
  - Brand voice and tone recommendations
  - Unique selling proposition (USP)
  - Conversion path and call-to-action (CTA) suggestions
- Research results stored in user profile for ongoing use

### AI Ideation Chatbot
- Interactive chat interface where users can input:
  - Campaign goals
  - Target audience details
  - Industry information
- AI generates creative marketing suggestions including:
  - Ad copy ideas
  - Campaign hooks
  - Social content themes
- Uses stored company research as context for personalized recommendations
- Real-time conversation flow with message history
- Dynamically retrieves appropriate API keys for external service calls

### Enhanced Dashboard
- Overview of all past ideation sessions
- Each session displays:
  - Timestamp of creation
  - Campaign tags/labels
  - Session preview/summary
- New "Company Insights" section displaying:
  - Market overview summary
  - Customer base insights
  - Brand voice recommendations
  - USP highlights
  - CTA suggestions
- Session management capabilities:
  - Rename sessions
  - Delete sessions
  - Reopen sessions to continue conversations

### API Key Management (Admin Only)
- Secure storage and management of service API keys
- Admin interface for managing integrations with external services
- View all integrated services with last updated timestamps
- Add or update API keys for services like Perplexity, OpenAI, and future multimedia generators
- Keys stored securely in backend memory only (no local storage persistence)
- Encrypted transmission via HTTPS

### Navigation
- Three main sections:
  - "Ideation" - Chat interface for new idea generation
  - "Dashboard" - Management of past sessions and company insights
  - "API Keys" or "Integrations" - Admin-only API key management interface
- Clean, modern interface optimized for future feature additions

## Backend Data Storage
- **User Profiles**: Enhanced to store company name, business URL, and structured research data:
  - `marketOverview`: Market analysis and trends
  - `customerBase`: Customer demographics and characteristics
  - `psychographics`: Target audience pain points and aspirations
  - `brandVoice`: Recommended brand voice and tone
  - `usp`: Unique selling proposition
  - `cta`: Conversion path and call-to-action recommendations
- **Ideation Sessions**: Store complete chat conversations with timestamps, user inputs, AI responses, and session metadata
- **Session Tags**: Store user-defined tags and labels for organizing sessions
- **API Keys**: Securely store service API keys with service names and timestamps (admin-only access, in-memory storage)

## Backend Operations
- Enhanced user profile creation with company research integration
- Perplexity Sonar API integration for company research with dynamic API key retrieval
- Store and retrieve structured company research data
- Create new ideation sessions with company context
- Save chat messages and AI responses
- Retrieve user's session history
- Update session metadata (names, tags)
- Delete sessions
- Generate AI responses using company research as context for personalized marketing recommendations
- **API Key Management**:
  - `addOrUpdateApiKey(serviceName: Text, apiKey: Text)`: Create or update API keys (admin-only)
  - `getApiKey(serviceName: Text)`: Internal query for retrieving API keys (backend use only)
  - Secure storage with no query access for regular users
  - Dynamic API key retrieval for external service calls

## External API Integration
- **Perplexity Sonar API**: Called during onboarding to research user's company and generate business intelligence report
- **Future AI Services**: Support for additional services like OpenAI and multimedia generators through dynamic API key management

## Security Requirements
- API keys encrypted in transit via HTTPS
- API keys stored securely in backend memory only
- No local storage persistence of sensitive data
- Admin-only access to API key management functions
- Regular users cannot query or access stored API keys
