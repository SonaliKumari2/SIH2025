# 🏅 Badge System Documentation

## Overview

The Badge System is a comprehensive gamification feature that rewards students for achieving specific milestones and completing environmental actions. It works seamlessly with the existing Rank and XP systems to provide additional motivation and recognition.

## 🎯 Features

### Core Features

- **17 Starter Badges** across multiple categories
- **4 Rarity Tiers** (Common, Rare, Epic, Legendary)
- **Automatic Badge Checking** integrated with XP awarding
- **Real-time Unlock Animations** with confetti effects
- **Tab-based UI** integrated with Ranks page
- **Comprehensive API** for badge management

### Badge Categories

1. **Milestone Badges** - XP and rank achievements
2. **Achievement Badges** - Task completion and streaks
3. **Special Badges** - Unique accomplishments
4. **Seasonal Badges** - Time-limited rewards (future)

## 🏆 Badge Tiers

### Badge Rarities

- **Common** (⚪) - Basic achievements, yellow/orange styling
- **Rare** (🔵) - Notable accomplishments, blue/indigo styling
- **Epic** (🟣) - Significant achievements, purple/pink styling
- **Legendary** (🟡) - Ultimate accomplishments, amber/gold styling

## 📋 Complete Badge List

### XP Milestone Badges

| Badge             | Icon | XP Required | Rarity    | Description                        |
| ----------------- | ---- | ----------- | --------- | ---------------------------------- |
| First Steps       | 👶   | 0 (1 task)  | Common    | Complete your first task           |
| Eco Starter       | 🌱   | 100         | Common    | Building environmental momentum    |
| Halfway Hero      | ⭐   | 500         | Rare      | Significant environmental progress |
| Legendary Learner | 🏆   | 1000        | Epic      | True environmental champion        |
| Planet Guardian   | 🌍   | 2500        | Legendary | Ultimate environmental dedication  |

### Streak & Consistency Badges

| Badge                | Icon | Requirement   | Rarity    | Description                                |
| -------------------- | ---- | ------------- | --------- | ------------------------------------------ |
| Consistency Champ    | 🔥   | 5-day streak  | Rare      | Amazing dedication to environmental action |
| Streak Master        | ⚡   | 7-day streak  | Epic      | A whole week of environmental action       |
| Marathon Eco-Warrior | 🏃‍♂️   | 30-day streak | Legendary | 30 days of continuous action               |

### Task Achievement Badges

| Badge                | Icon | Requirement   | Rarity | Description                        |
| -------------------- | ---- | ------------- | ------ | ---------------------------------- |
| Task Tackler         | ✅   | 5 tasks       | Common | Getting things done                |
| Submission Superstar | 🌟   | 3 outstanding | Rare   | Quality work recognized            |
| Perfectionist        | 💎   | 5 outstanding | Epic   | Excellence in environmental action |

### Rank Achievement Badges

| Badge            | Icon | Requirement   | Rarity | Description                         |
| ---------------- | ---- | ------------- | ------ | ----------------------------------- |
| Growing Strong   | 🌿   | Sapling rank  | Common | Environmental knowledge flourishing |
| Standing Tall    | 🌳   | Tree rank     | Rare   | Standing tall with achievements     |
| Forest Protector | 🛡️   | Guardian rank | Epic   | True guardian of the environment    |

### Special Achievement Badges

| Badge       | Icon | Requirement               | Rarity | Description                 |
| ----------- | ---- | ------------------------- | ------ | --------------------------- |
| Speed Demon | 💨   | Complete task in 2hrs     | Rare   | Lightning fast completion   |
| Early Bird  | 🐦   | First 10 to complete task | Rare   | Early adopter of challenges |
| Team Player | 🤝   | 3 collaborative tasks     | Epic   | Collaboration champion      |

## 🔧 Technical Implementation

### Backend Architecture

#### Models

- **Badge Model** - Badge definitions and criteria
- **StudentBadge Model** - Join table for user badge unlocks
- **BadgeChecker Service** - Badge evaluation and awarding logic

#### Key Components

```javascript
// Badge criteria types
'xp_threshold'; // XP-based badges
'task_completion'; // Task count badges
'streak_days'; // Streak-based badges
'rank_achievement'; // Rank unlock badges
'outstanding_count'; // Outstanding submission badges
'manual'; // Special logic badges
```

#### API Endpoints

```
GET    /api/v1/badges                    # All badges with unlock status
GET    /api/v1/badges/unlocked          # User's unlocked badges only
POST   /api/v1/badges/check/:studentId  # Check and award new badges
GET    /api/v1/badges/:id               # Specific badge details
GET    /api/v1/badges/stats/overview    # Badge statistics (admin)
GET    /api/v1/badges/leaderboard/recent # Recent unlocks leaderboard
GET    /api/v1/badges/categories/:cat   # Badges by category
POST   /api/v1/badges/force-check/:id   # Force check all badges (admin)
```

### Frontend Architecture

#### Components

- **BadgeCard** - Individual badge display with rarity styling
- **ConfettiAnimation** - Celebration animation for unlocks
- **Ranks Page** - Tab-based interface (Ranks + Badges)

#### React Query Hooks

```javascript
useBadges(); // All badges with unlock status
useUnlockedBadges(); // User's unlocked badges
useCheckBadges(); // Manual badge checking
useBadgeDetails(); // Specific badge info
useBadgeLeaderboard(); // Recent unlocks
useBadgeStats(); // Statistics (admin)
```

### Integration Points

#### XP Award Integration

Badge checking is automatically triggered when:

- XP is awarded to a user
- Tasks are approved by teachers
- User levels up or ranks up
- Streaks are updated

#### Real-time Updates

- Badge unlocks trigger confetti animations
- Toast notifications for new badges
- Optimistic UI updates with React Query
- Real-time badge count updates

## 🎨 User Experience

### Badge Display

- **Unlocked badges**: Full color with rarity-based styling
- **Locked badges**: Grayscale with lock overlay
- **Unlock criteria**: Clear requirements shown
- **Unlock animations**: Bounce effect + confetti

### Tab Interface

- **Rank Progress Tab**: Focus on rank progression
- **Badge Collection Tab**: Complete badge showcase
- **Filter system**: All/Unlocked/Locked badges
- **Progress indicators**: Badge counts and completion

### Celebration Features

- **Confetti animation** on badge unlock
- **Toast notifications** with badge details
- **Bounce animations** for newly unlocked badges
- **Rarity-based styling** for visual hierarchy

## 🚀 Setup Instructions

### 1. Seed the Badges

```bash
# Method 1: Direct API call (logged in as admin)
POST /api/v1/seed/badges

# Method 2: Run script directly
cd packages/server
node scripts/seedBadges.js

# Method 3: Browser console (admin user)
fetch('/api/v1/seed/badges', {
  method: 'POST',
  credentials: 'include'
}).then(r => r.json()).then(console.log)
```

### 2. Verify Installation

1. Navigate to `/ranks` page
2. Click "Badge Collection" tab
3. Verify badges are displayed
4. Complete a task to test automatic badge awarding

### 3. Test Badge Awarding

```bash
# Force check all badges for a user (admin only)
POST /api/v1/badges/force-check/:studentId

# Check specific user badges
GET /api/v1/badges/check/:studentId
```

## 🧪 Testing

### Manual Testing Checklist

- [ ] Badge seeding works correctly
- [ ] Badges display in grid layout
- [ ] Filter tabs work (All/Unlocked/Locked)
- [ ] Badge unlock animations trigger
- [ ] Confetti animation plays on unlock
- [ ] Toast notifications appear
- [ ] Rarity styling displays correctly
- [ ] Tab switching works smoothly
- [ ] Mobile responsiveness

### Automated Testing

```bash
# Run badge-related tests
npm test -- --grep "badge"

# Test badge checker service
npm test tests/badgeChecker.test.js

# Test badge API endpoints
npm test tests/badges.api.test.js
```

## 📊 Analytics & Monitoring

### Badge Statistics

- Total badges unlocked across all users
- Most/least common badge unlocks
- Badge unlock trends over time
- User engagement metrics

### Performance Monitoring

- Badge checking performance
- Database query optimization
- Frontend rendering performance
- Animation smoothness

## 🔮 Future Enhancements

### Planned Features

1. **Seasonal Badges** - Limited-time special badges
2. **Social Features** - Badge sharing and showcasing
3. **Custom Badges** - Teacher-created school-specific badges
4. **Badge Collections** - Themed badge groups
5. **Leaderboards** - Badge-based rankings
6. **Notifications** - Email/push for badge unlocks

### Advanced Features

1. **Badge Trading** - Student badge exchange system
2. **Badge Challenges** - Time-limited badge events
3. **Mega Badges** - Badges requiring multiple other badges
4. **Progress Tracking** - Detailed badge progress indicators
5. **Badge Stories** - Rich descriptions and unlock stories

## 🐛 Troubleshooting

### Common Issues

#### Badges Not Displaying

1. Check if badges are seeded: `GET /api/v1/badges`
2. Verify API connectivity
3. Check browser console for errors
4. Ensure user is authenticated

#### Badges Not Unlocking

1. Verify badge criteria in database
2. Check badge checker service logs
3. Test with force check endpoint
4. Verify XP/task data is correct

#### Animation Issues

1. Check React Query cache invalidation
2. Verify confetti animation triggers
3. Test on different browsers/devices
4. Check for JavaScript errors

### Debug Commands

```bash
# Check badge data
GET /api/v1/badges

# Force badge check
POST /api/v1/badges/force-check/:userId

# View badge statistics
GET /api/v1/badges/stats/overview

# Check recent unlocks
GET /api/v1/badges/leaderboard/recent
```

## 📚 API Documentation

### Badge Object Structure

```javascript
{
  _id: "badge_id",
  title: "Badge Name",
  description: "Badge description",
  icon: "🏆",
  unlockCriteria: "Requirement description",
  criteriaType: "xp_threshold",
  criteriaValue: 100,
  category: "milestone",
  rarity: "common",
  order: 1,
  isActive: true,
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z"
}
```

### StudentBadge Object Structure

```javascript
{
  _id: "student_badge_id",
  studentId: "user_id",
  badgeId: "badge_id",
  unlockedAt: "2024-01-01T00:00:00.000Z",
  context: {
    trigger: "automatic",
    xp: 500,
    level: 3
  },
  notificationSent: false
}
```

## 🎉 Conclusion

The Badge System provides a comprehensive gamification layer that enhances student engagement through meaningful rewards and recognition. With automatic badge checking, beautiful animations, and seamless integration with the existing XP and Rank systems, it creates a motivating environment for environmental action.

The system is designed for scalability, with support for custom badges, seasonal events, and advanced social features planned for future releases.
