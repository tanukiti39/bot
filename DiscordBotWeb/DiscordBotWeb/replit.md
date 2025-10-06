# Overview

This is a full-stack Discord bot application designed for Japanese Discord communities, with a particular focus on Genshin Impact features. The system consists of three main components:

1. **Discord Bot** - Built with discord.js v14, handles server events, slash commands, and real-time interactions
2. **Web Server** - Express.js backend providing authentication, dashboard, and API endpoints
3. **Database** - MongoDB (via Mongoose) for persistent storage of guild configurations, user warnings, and playlists

The application is designed to run 24/7 on Replit's deployment infrastructure and provides multifunctional capabilities including Genshin Impact multiplayer recruitment, music playback, AI chat, voice channel management, moderation tools, and automated content posting.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Application Entry Point

The application uses a dual-service architecture with both the Discord bot and web server running concurrently. The `index.js` file orchestrates startup of both services, ensuring graceful error handling and proper initialization order.

**Rationale**: Separating bot and web concerns allows independent scaling and maintenance while sharing the same database layer.

## Discord Bot Architecture

### Command System
- **Pattern**: Slash command-based interaction model using Discord.js v14 builders
- **Structure**: Commands organized by category (genshin, music, setup, utility, vc)
- **Loading**: Dynamic command loading from `/bot/commands` directory
- **Registration**: Commands registered globally using Discord REST API

**Why slash commands**: Modern Discord best practice, provides built-in validation, better UX with autocomplete and inline help.

### Event Handling
- **Interaction Router**: Separates button interactions and modal submissions into dedicated handlers
- **Voice State Management**: Tracks voice channel joins/leaves for temporary VC cleanup and AFK detection
- **Message Events**: Handles AI chat, spam detection, link checking, and logging

**Design Decision**: Event handlers are separated into utility modules rather than monolithic event files for better maintainability and testing.

### State Management
- **In-Memory Collections**: Uses Discord.js Collections and Maps for runtime state
  - `musicQueues` - Per-guild music playback state
  - `aiConversations` - Per-user AI chat contexts
  - `ttsConnections` - Voice channel TTS connections
  - `userMessageTimestamps` - Anti-spam tracking
  - `afkTimers` - Timeout tracking for AFK detection

**Trade-off**: In-memory state is lost on restart but provides fast access. Critical data (guild configs, warnings) is persisted to MongoDB.

### Feature Modules

#### Genshin Impact System
- **Recruitment**: Modal-based form submission → Thread creation → Management panel with VC creation
- **Build Cards**: Integrates with Enka.Network API for character data
- **Scheduled Posts**: Cron-based daily material guides and event notifications (15-min intervals)

**Architecture**: Event-driven with button/modal interactions, uses thread-based organization for recruitment management.

#### Music Player
- **Library**: play-dl for YouTube/Spotify streaming
- **Voice**: @discordjs/voice for audio playback
- **Queue System**: Per-guild queue with loop, shuffle, and volume controls

**Chosen over**: discord-player (lighter weight), ytdl-core (more reliable for Spotify).

#### AI Chat
- **Provider**: Google Gemini (via @google/generative-ai)
- **Context**: Per-user conversation history maintained in memory
- **Activation**: Channel-based (configured per guild)

**Design**: Conversational context is user-scoped rather than channel-scoped to maintain coherent dialogues.

#### Moderation & Security
- **Anti-Raid**: Tracks join timestamps, auto-bans new accounts during raid conditions
- **Anti-Spam**: Rate limiting based on configurable message count/time window
- **Link Checking**: Google Safe Browsing API integration for malicious URL detection
- **Warning System**: Database-backed warning/kick/ban history per user per guild

**Security Layer**: Multi-tiered approach with both automated (raid/spam) and manual (warnings) moderation tools.

## Web Server Architecture

### Authentication
- **Strategy**: Passport.js with Discord OAuth2 strategy
- **Session**: Express-session with configurable secret
- **Flow**: Discord OAuth → Profile + Guild list → Dashboard access

**Why Discord OAuth**: Eliminates separate user management, leverages existing Discord identity, provides guild membership verification.

### Routing Strategy
- `/` - Landing page with bot information
- `/auth/discord` - OAuth initiation
- `/auth/discord/callback` - OAuth callback handler
- `/verify/:userId/:guildId` - IP verification endpoint for anti-raid

**Design**: RESTful structure with clear separation between public pages and authenticated endpoints.

### Frontend
- **Approach**: Server-side rendered HTML with inline CSS/JS
- **Styling**: Embedded styles for simplicity (no build step required)
- **Deployment**: Static assets served from `/web/public`

**Trade-off**: Chose simplicity over SPA framework to minimize dependencies and build complexity for Replit deployment.

## Data Layer

### MongoDB Schema Design

#### GuildConfig
- **Purpose**: Per-guild bot configuration and feature toggles
- **Key Fields**: Channel IDs for various features, moderation settings, reaction roles, temporary VC tracking
- **Indexes**: Unique on guildId

**Design**: Single document per guild with embedded arrays for related data (reaction roles, temp VCs) rather than separate collections.

#### UserWarning
- **Purpose**: Moderation history tracking
- **Structure**: Compound index on guildId + userId, embedded arrays for warnings/bans/kicks
- **Audit Trail**: Each entry includes moderator ID, reason, timestamp

**Why embedded**: Warnings are always queried per-user per-guild, embedding avoids joins and improves read performance.

#### Playlist
- **Purpose**: Music playlist storage
- **Structure**: Per-guild playlists with embedded song arrays
- **Indexes**: Compound unique on guildId + name

### Connection Management
- **Library**: Mongoose for schema validation and connection pooling
- **Connection**: Established before bot/web services start
- **Error Handling**: Startup fails if database connection cannot be established

**Reliability**: Fail-fast on DB connection errors prevents partial initialization and data corruption.

# External Dependencies

## Discord Integration
- **discord.js v14**: Core bot framework with gateway, REST, and voice support
- **@discordjs/voice**: Voice channel connection and audio streaming
- **@discordjs/builders**: Slash command and embed builders

## Database
- **mongoose v8**: MongoDB ODM with schema validation
- **MongoDB Atlas**: Cloud-hosted database (connection string via environment variable)

## AI & Translation
- **@google/generative-ai**: Gemini Pro API client for AI chat
- **@vitalets/google-translate-api**: Message translation feature
- **Google Safe Browsing API**: Malicious link detection (optional, API key required)

## Media & Audio
- **play-dl**: YouTube and Spotify audio streaming
- **ffmpeg-static**: FFmpeg binary for audio processing
- **opusscript**: Opus audio codec for voice
- **canvas**: Image generation for build cards and material guides

## Web Server
- **express v5**: HTTP server and routing
- **express-session**: Session management
- **passport**: Authentication middleware
- **passport-discord**: Discord OAuth2 strategy

## Utilities
- **axios**: HTTP client for external APIs (Enka.Network, HoYoLAB)
- **node-cron**: Scheduled task execution (daily posts, event checks)
- **dotenv**: Environment variable management

## Environment Variables Required
```
DISCORD_TOKEN - Bot token
DISCORD_CLIENT_ID - OAuth client ID
DISCORD_CLIENT_SECRET - OAuth client secret
MONGODB_URI - MongoDB connection string
GEMINI_API_KEY - Google Gemini API key (optional)
SAFE_BROWSING_API_KEY - Google Safe Browsing key (optional)
SESSION_SECRET - Express session secret
WEB_URL - Public web server URL
```

## Third-Party APIs
- **Enka.Network**: Genshin Impact character data (public API)
- **HoYoLAB**: Event information scraping (implemented but data source TBD)
- **YouTube/Spotify**: Audio streaming via play-dl
- **Google Gemini**: AI chat responses
- **Google Translate**: Message translation
- **Google Safe Browsing**: URL safety checks

## Deployment Platform
- **Target**: Replit Deployments
- **Runtime**: Node.js
- **Constraints**: Single process for both bot and web server, persistent storage via MongoDB Atlas only