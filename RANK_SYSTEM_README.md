# 🏆 EcoQuest Rank System

## Overview

The EcoQuest Rank System is a comprehensive gamification feature that motivates students through eco-themed progression tiers, XP rewards, and achievement badges. Students earn XP through environmental actions and unlock ranks as they progress.

## 🌱 Rank Tiers

| Rank                 | Icon | XP Range       | Description                                                                       |
| -------------------- | ---- | -------------- | --------------------------------------------------------------------------------- |
| **Seedling**         | 🌱   | 0 - 99 XP      | Every great forest starts with a single seed. Begin your environmental journey!   |
| **Sapling**          | 🌿   | 100 - 499 XP   | Growing strong! You're developing your environmental awareness and taking action. |
| **Tree**             | 🌳   | 500 - 999 XP   | Standing tall with solid environmental knowledge and consistent eco-actions.      |
| **Forest Guardian**  | 🛡️   | 1000 - 1999 XP | Protecting and nurturing the environment with dedication and expertise.           |
| **Eco Warrior**      | ⚔️   | 2000 - 4999 XP | Fighting for the planet with passion and inspiring others to join the cause.      |
| **Planet Protector** | 🌍   | 5000+ XP       | The ultimate environmental champion, leading the way to a sustainable future.     |

## ⚡ XP Reward System

### Core Actions

- **Start a task**: +10 XP
- **Submit proof**: +20 XP
- **Teacher approval**: +50 XP
- **Outstanding submission**: +30 XP bonus
- **Peer validations**: +5 XP (max +25/week)

### Bonus Multipliers

- **Quick completion** (≤24 hours): +50% bonus
- **Fast completion** (≤72 hours): +20% bonus
- **Outstanding work**: +20% bonus (stacks with time bonuses)

### Level Formula

```
Level = floor(sqrt(XP / 100)) + 1
```

## 🏅 Badge System

Students can unlock various badges based on their environmental actions:

- **First Steps**: Complete your first task
- **Consistent Actor**: Maintain a 7-day streak
- **Outstanding Performer**: Receive 5 outstanding ratings
- **Eco Leader**: Reach Forest Guardian rank
- And many more...

## 🔧 Technical Implementation

### Backend Components

#### Models

- **Rank Model**: Stores rank definitions with XP thresholds
- **User Model**: Extended with `rankCode`, `xp`, and `level` fields
- **EcoPointTransaction**: Tracks XP awards with metadata

#### Services

- **awardXP Service**: Atomic XP awarding with transaction safety
- **XP Utils**: Level calculation and rank determination logic
- **Badge Engine**: Automated badge awarding system

#### API Endpoints

```
GET    /api/v1/ranks                    # Get all ranks
GET    /api/v1/ranks/users/me/ranks     # Get user's rank status
POST   /api/v1/ranks/users/me/preview-xp # Preview XP changes
GET    /api/v1/ranks/leaderboard/top    # Get top users by rank
GET    /api/v1/ranks/:code              # Get specific rank details
POST   /api/v1/seed/ranks               # Seed default ranks (admin)
```

### Frontend Components

#### Pages

- **Ranks.jsx**: Main ranks and badges page with two-column layout

#### Components

- **RankCard.jsx**: Individual rank tier display
- **BadgeCard.jsx**: Badge display with lock/unlock states
- **XPInfoTooltip.jsx**: Interactive XP explanation (tooltip/modal)

#### Hooks

- **useRanks()**: Fetch all ranks
- **useMyRankStatus()**: Fetch user's rank progress
- **usePreviewXP()**: Preview rank changes
- **useRankLeaderboard()**: Fetch leaderboard data

## 🎯 User Experience Features

### Visual Feedback

- **Current rank highlighting** with green glow effect
- **Progress bars** showing advancement to next rank
- **Level-up animations** with confetti effects
- **Toast notifications** for achievements

### Accessibility

- **Keyboard navigation** for all interactive elements
- **Screen reader support** with proper ARIA labels
- **Mobile-responsive design** with touch-friendly interactions
- **High contrast** mode support

### Real-time Updates

- **Instant rank updates** when XP changes
- **Optimistic UI updates** for better responsiveness
- **Live progress tracking** across all components

## 🚀 Setup Instructions

### 1. Seed Ranks (Development)

```bash
# Via API endpoint (requires admin auth)
POST /api/v1/seed/ranks

# Or run script directly
node packages/server/scripts/seedRanks.js
```

### 2. Database Migration

```bash
# Update existing users with default rank
db.users.updateMany(
  { rankCode: { $exists: false } },
  { $set: { rankCode: 'seedling', xp: 0, level: 1 } }
)
```

### 3. Environment Variables

No additional environment variables required. The system uses existing MongoDB and JWT configurations.

## 🧪 Testing

### Run Tests

```bash
# Server tests
cd packages/server
npm test

# Specific test suites
npm test xp.test.js
npm test awardXP.test.js
npm test ranks.api.test.js
```

### Test Coverage

- **XP Utils**: Level calculation, rank determination
- **Award XP Service**: Atomic transactions, idempotency
- **API Endpoints**: All rank endpoints with authentication
- **Edge Cases**: Invalid inputs, boundary values

## 📊 Analytics & Monitoring

### Key Metrics

- **Rank distribution** across user base
- **XP earning patterns** by action type
- **Level progression rates** over time
- **Badge unlock frequency** and patterns

### Performance Considerations

- **Database indexes** on `xp`, `rankCode`, and `level` fields
- **Caching** for rank definitions (60s TTL)
- **Transaction optimization** for concurrent XP awards
- **Query optimization** for leaderboards

## 🔮 Future Enhancements

### Planned Features

- **Seasonal ranks** with time-limited availability
- **Team ranks** for school-based competition
- **Custom badges** for specific achievements
- **Rank decay** for inactive users
- **Advanced analytics** dashboard for teachers

### Extensibility

- **Plugin system** for custom XP sources
- **Configurable rank tiers** via admin interface
- **Dynamic badge criteria** based on user behavior
- **Integration** with external environmental APIs

## 🐛 Troubleshooting

### Common Issues

1. **User stuck at same rank**
   - Check XP calculation in database
   - Verify rank thresholds in Rank collection
   - Run rank recalculation script

2. **XP not updating after approval**
   - Check transaction logs for errors
   - Verify awardXP service is being called
   - Check for duplicate actionId blocking awards

3. **Ranks page loading slowly**
   - Check database indexes are present
   - Verify rank caching is working
   - Monitor API response times

### Debug Commands

```bash
# Check user's current rank data
db.users.findOne({email: "user@example.com"}, {xp: 1, level: 1, rankCode: 1})

# Verify rank definitions
db.ranks.find().sort({order: 1})

# Check recent XP transactions
db.ecopointtransactions.find({userId: ObjectId("...")}).sort({createdAt: -1}).limit(10)
```

## 📝 API Documentation

### Get User Rank Status

```http
GET /api/v1/ranks/users/me/ranks
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "currentXP": 250,
    "currentLevel": 2,
    "currentRank": {
      "code": "sapling",
      "name": "Sapling",
      "icon": "🌿",
      "minXP": 100,
      "maxXP": 499
    },
    "nextRank": {
      "code": "tree",
      "name": "Tree",
      "minXP": 500
    },
    "xpToNextRank": 250,
    "rankProgress": {
      "percentage": 37.5,
      "currentRankXP": 150,
      "totalRankXP": 400
    },
    "ranks": [...],
    "badges": [...]
  }
}
```

### Preview XP Changes

```http
POST /api/v1/ranks/users/me/preview-xp
Authorization: Bearer <token>
Content-Type: application/json

{
  "upcomingXP": 300
}

Response:
{
  "success": true,
  "data": {
    "current": {
      "xp": 250,
      "level": 2,
      "rank": { "code": "sapling" }
    },
    "preview": {
      "xp": 550,
      "level": 3,
      "rank": { "code": "tree" },
      "levelChanged": true,
      "rankChanged": true
    }
  }
}
```

---

**Built with 💚 for environmental education and student engagement**
