# 🧪 EcoQuest Rank System Testing Checklist

## Backend Testing

### ✅ Database Setup

- [ ] Run `npm install` in server package
- [ ] Start MongoDB instance
- [ ] Seed ranks: `POST /api/v1/seed/ranks` (as admin)
- [ ] Verify 6 ranks created in database

### ✅ API Endpoints

- [ ] `GET /api/v1/ranks` - Returns all ranks (public)
- [ ] `GET /api/v1/ranks/users/me/ranks` - Returns user rank status (auth required)
- [ ] `POST /api/v1/ranks/users/me/preview-xp` - Previews XP changes (auth required)
- [ ] `GET /api/v1/ranks/leaderboard/top` - Returns top users (public)
- [ ] `GET /api/v1/ranks/seedling` - Returns specific rank (public)

### ✅ XP Awarding Flow

- [ ] Create test task as teacher
- [ ] Student accepts and completes task
- [ ] Teacher approves task
- [ ] Verify XP awarded (50 base + 30 if outstanding)
- [ ] Check user's level and rank updated
- [ ] Verify EcoPointTransaction created
- [ ] Test idempotency (no double awarding)

### ✅ Unit Tests

```bash
cd packages/server
npm test xp.test.js
npm test awardXP.test.js
npm test ranks.api.test.js
```

## Frontend Testing

### ✅ Navigation

- [ ] Ranks & Badges link appears in sidebar
- [ ] Route `/ranks` accessible to authenticated users
- [ ] Page loads without errors

### ✅ Ranks Page Layout

- [ ] Two-column layout on desktop
- [ ] Single column stack on mobile
- [ ] Current XP, Level, and Rank displayed
- [ ] Progress bar shows correct percentage
- [ ] All 6 rank tiers displayed

### ✅ Rank Cards

- [ ] Current rank highlighted with green glow
- [ ] Unlocked ranks show full color
- [ ] Locked ranks show grayed out with lock overlay
- [ ] XP to unlock displayed for locked ranks

### ✅ XP Info Tooltip

- [ ] Question mark icon appears next to XP
- [ ] Desktop: Hover shows tooltip
- [ ] Mobile: Tap opens modal
- [ ] "Learn more" link opens detailed modal
- [ ] Modal closes with X button or ESC key

### ✅ Badge System

- [ ] Badge filter tabs work (All/Unlocked/Locked)
- [ ] Badge counts correct in tabs
- [ ] Unlocked badges show in full color
- [ ] Locked badges show grayed with lock
- [ ] Badge descriptions display correctly

### ✅ Real-time Updates

- [ ] Approve a task for current user
- [ ] Rank status updates immediately
- [ ] Level up animation triggers if applicable
- [ ] Toast notification shows success message

### ✅ Responsive Design

- [ ] Works on mobile (320px+)
- [ ] Works on tablet (768px+)
- [ ] Works on desktop (1024px+)
- [ ] Touch targets appropriate size
- [ ] Text readable at all sizes

### ✅ Accessibility

- [ ] Tab navigation works throughout
- [ ] Screen reader announcements appropriate
- [ ] Color contrast meets WCAG standards
- [ ] Focus indicators visible
- [ ] ARIA labels present

## Integration Testing

### ✅ Complete User Flow

1. [ ] Student registers account (starts at Seedling rank)
2. [ ] Teacher creates environmental task
3. [ ] Student accepts and starts task
4. [ ] Student updates progress to 100%
5. [ ] Student submits proof files
6. [ ] Teacher reviews and approves (marks outstanding)
7. [ ] Student receives XP (50 base + 30 outstanding = 80 XP)
8. [ ] Student visits Ranks page
9. [ ] Progress bar shows advancement
10. [ ] If enough XP, rank upgrade occurs

### ✅ Edge Cases

- [ ] User with 0 XP shows Seedling rank
- [ ] User with maximum XP shows Planet Protector
- [ ] Boundary XP values (99, 100, 499, 500, etc.)
- [ ] Network errors handled gracefully
- [ ] Loading states display properly
- [ ] Empty states show helpful messages

## Performance Testing

### ✅ Load Testing

- [ ] Ranks page loads in <2 seconds
- [ ] API responses <500ms
- [ ] Database queries optimized with indexes
- [ ] No N+1 query problems
- [ ] Caching working for rank definitions

### ✅ Concurrent XP Awards

- [ ] Multiple simultaneous task approvals
- [ ] No race conditions in XP calculations
- [ ] Transaction integrity maintained
- [ ] Consistent rank updates

## Security Testing

### ✅ Authentication

- [ ] Unauthenticated requests to `/users/me/ranks` return 401
- [ ] User can only see their own rank status
- [ ] Admin endpoints require admin role
- [ ] JWT tokens validated properly

### ✅ Input Validation

- [ ] Invalid XP amounts rejected
- [ ] SQL injection attempts blocked
- [ ] XSS attempts sanitized
- [ ] Rate limiting works on endpoints

## Browser Compatibility

### ✅ Modern Browsers

- [ ] Chrome 90+ ✅
- [ ] Firefox 88+ ✅
- [ ] Safari 14+ ✅
- [ ] Edge 90+ ✅

### ✅ Mobile Browsers

- [ ] iOS Safari ✅
- [ ] Android Chrome ✅
- [ ] Samsung Internet ✅

## Deployment Checklist

### ✅ Environment Setup

- [ ] Production MongoDB configured
- [ ] Environment variables set
- [ ] SSL certificates installed
- [ ] CDN configured for static assets

### ✅ Database Migration

- [ ] Backup existing database
- [ ] Run rank seeding script
- [ ] Update existing users with default rank
- [ ] Verify indexes created

### ✅ Monitoring

- [ ] Error logging configured
- [ ] Performance monitoring active
- [ ] Database metrics tracked
- [ ] User activity analytics

## Post-Deployment Verification

### ✅ Smoke Tests

- [ ] All rank endpoints responding
- [ ] XP awarding working in production
- [ ] Frontend loads without errors
- [ ] User registration creates proper ranks

### ✅ User Acceptance

- [ ] Teachers can create and review tasks
- [ ] Students can progress through ranks
- [ ] Badge system working correctly
- [ ] Leaderboards updating properly

---

## Quick Test Commands

### Backend

```bash
# Install dependencies
npm install

# Run tests
npm test

# Start development server
npm run dev

# Seed ranks (via API as admin)
curl -X POST http://localhost:5000/api/v1/seed/ranks \
  -H "Authorization: Bearer <admin-token>"
```

### Frontend

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### Database

```javascript
// Check ranks collection
db.ranks.find().sort({ order: 1 });

// Check user with rank data
db.users.findOne({}, { xp: 1, level: 1, rankCode: 1 });

// Check XP transactions
db.ecopointtransactions.find().sort({ createdAt: -1 }).limit(5);
```

---

**🎯 Success Criteria**: All checklist items completed with no critical issues found.
