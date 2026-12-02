# Personal Discovery Map — MVP Build Specification

## 0. Mission

Build the first working MVP of a mobile app whose core loop is:

**Import your past → understand your preferences → discover somewhere new → track your future → learn from feedback.**

The initial geographic scope is **New York City only**.

The product is NOT a generic travel guide and NOT a social app.

The core value proposition is:

> **A personal map that learns where you've been and what you like, then helps you discover somewhere new.**

The first version should optimize for one thing:

> Can a new user install the app, import their photos, answer a few lightweight preference questions, and receive genuinely personalized NYC weekend outing recommendations?

Do not over-engineer the product.

---

# 1. Platform / Tech Stack

## Mobile

Use:

- React Native
- TypeScript
- Expo only where it does not interfere with required native capabilities
- Prefer a development/build setup that allows native iOS and Android modules

Do NOT build two separate native apps.

The architecture must allow future native optimization without rewriting the product.

## Map

Use a native-backed map implementation.

Preferred architecture:

### iOS
- Apple MapKit underneath

### Android
- Google Maps SDK underneath

Expose the map to React Native through a clean abstraction.

The React Native layer should not contain platform-specific map logic.

Create an abstraction such as:

```text
PersonalMap
 ├── showVisitedAreas()
 ├── showVisitedPlaces()
 ├── showRecommendations()
 ├── showRoute()
 ├── centerOnUser()
 └── selectPlace()
```

Do not build custom map rendering infrastructure in V0.

## Location

Use native location APIs.

iOS:
- Core Location

Android:
- Fused Location Provider

Tracking should happen in the native layer where appropriate and send normalized location events into the shared application layer.

The app must be designed for background tracking from the beginning, even if Android/iOS background permission behavior differs.

## Photos

Use native photo APIs.

iOS:
- PhotoKit

Android:
- Android Photo Picker / MediaStore as appropriate

The app should request the minimum necessary permissions.

Do not upload the user's entire photo library to the backend.

For V0, photo metadata should be processed locally whenever practical.

Extract:

- latitude
- longitude
- timestamp
- asset identifier
- basic metadata

Do not upload actual photos unless explicitly needed.

## Backend

Use Supabase:

- PostgreSQL
- Authentication
- Storage only when necessary
- Edge Functions for server-side logic

Keep the backend simple.

## Maps / Places

Use Google Maps Platform APIs initially for:

- Places
- place details
- routes
- travel time
- walking directions

The system should abstract the external provider so it can be replaced later.

## Recommendation engine

V0 should NOT use a machine-learning recommendation model.

Implement deterministic scoring.

The recommendation engine must be explainable.

---

# 2. Product Scope

The V0 app has six major capabilities:

1. Photo import
2. Personal map
3. Preference onboarding
4. NYC discovery recommendations
5. Background tracking
6. Feedback

Everything else is out of scope.

---

# 3. Explicitly DO NOT BUILD

Do NOT build:

- social features
- friends
- following
- sharing
- messaging
- couple mode
- chat interface
- AI chatbot
- yearly rewind
- gamification
- achievements
- badges
- global travel support
- Google Timeline integration
- event aggregation
- weather integration
- restaurant reservations
- sophisticated ML
- recommendation agents
- Fog of World animation
- public profiles
- complex account settings
- subscriptions
- payments

These are future possibilities, not MVP requirements.

---

# 4. Core User Journey

The complete first-time experience should be:

```text
Install
  ↓
Welcome
  ↓
Import Photos
  ↓
Build Personal Map
  ↓
Quick Preference Setup
  ↓
Choose exploration constraints
  ↓
Generate 3 NYC outing recommendations
  ↓
Compare options
  ↓
Choose one
  ↓
View route
  ↓
Start outing
  ↓
Background tracking
  ↓
Finish outing
  ↓
Rate experience
  ↓
Update preferences
  ↓
Better recommendation next time
```

---

# 5. Screen 1 — Welcome

Minimal screen.

Headline:

> Your city. Your map. Your next adventure.

Supporting text:

> Import your photos to build your personal map, then we'll help you discover places you haven't explored yet.

Primary CTA:

> Build my map

Secondary:

> Skip for now

Do not require account creation before the user sees value.

---

# 6. Screen 2 — Photo Import

Headline:

> Build your map from your photos

Explain:

> We'll use the location and time attached to your photos to understand where you've been.

CTA:

> Import photos

After permission:

1. Scan available photo metadata.
2. Extract geolocation.
3. Cluster photos geographically.
4. Identify NYC locations.
5. Ignore photos without location data.
6. Do not upload photo pixels by default.

Show progress:

```text
Scanning your photos…

Found:
12,842 photos

With location:
4,231

NYC locations:
47
```

Then transition to the personal map.

---

# 7. Photo Processing

Create a local normalized representation:

```typescript
type PhotoLocation = {
  assetId: string;
  latitude: number;
  longitude: number;
  timestamp?: string;
};
```

Cluster nearby photos.

Do not attempt perfect semantic understanding of every photo.

For V0, location + timestamp is sufficient.

The output should become:

```typescript
type VisitEvidence = {
  source: "photo";
  timestamp?: string;
  latitude: number;
  longitude: number;
  confidence: number;
};
```

---

# 8. Personal Map

This is the primary screen.

The map should occupy most of the screen.

Show:

- visited areas
- visited places
- photo clusters
- current location if permission is granted
- recommendation markers when relevant

Do NOT create a complicated fog-of-war visualization yet.

Simple visual distinction is enough:

- visited
- unexplored
- recommended

At the bottom show a lightweight summary:

```text
Your NYC

47 places
18 neighborhoods
1,284 geotagged photos
```

Primary CTA:

> Discover somewhere new

---

# 9. Visit Detection From Photos

For V0, convert photo clusters into approximate visits.

Example:

If 15 photos occur within a 500m radius over a 3-hour window:

```text
Visit:
Greenpoint
11:30 AM – 2:42 PM
```

Use confidence scores.

Do not claim perfect accuracy.

Store:

```typescript
type Visit = {
  id: string;
  userId: string;
  latitude: number;
  longitude: number;
  startTime?: string;
  endTime?: string;
  placeId?: string;
  source: "photo" | "tracking" | "import";
  confidence: number;
};
```

---

# 10. Preference Onboarding

After the map has been built, ask approximately 5–8 lightweight preference questions.

Do NOT use a long questionnaire.

Use large visual cards and binary choices.

The question should be behavioral rather than abstract.

Bad:

> Do you like architecture?

Good:

> Which would you rather do this Saturday?

Example pairs:

### Pair 1

Waterfront walk

vs

Historic neighborhood

### Pair 2

Creative street / art neighborhood

vs

Park / nature

### Pair 3

Food crawl

vs

Museum / cultural visit

### Pair 4

Quiet neighborhood

vs

Lively neighborhood

### Pair 5

Long wandering walk

vs

A few interesting destinations

### Pair 6

Hidden local places

vs

Famous must-see places

The user can tap either side.

Record the choice.

---

# 11. Preference Representation

Represent preferences as a simple vector.

Example:

```typescript
type PreferenceVector = {
  architecture: number;
  history: number;
  waterfront: number;
  nature: number;
  food: number;
  culture: number;
  nightlife: number;
  creativity: number;
  quiet: number;
  lively: number;
  walking: number;
  hiddenGems: number;
  touristAttractions: number;
};
```

Initial values come from onboarding.

Use normalized values from 0–1.

Do not build ML.

---

# 12. Exploration Constraints

After preference cards, ask only a few practical questions.

### Duration

Options:

- 1–2 hours
- 2–4 hours
- Half day

### Travel time

Options:

- ≤30 minutes
- ≤60 minutes
- Anywhere in NYC

### Walking

Options:

- Light
- Moderate
- Long walk

### Starting point

Use:

- current location if permission exists
- otherwise user-selected home/base location

Do not require precise home address storage unless necessary.

---

# 13. NYC Candidate Database

Create an initial NYC exploration dataset.

The candidate unit should not only be an individual POI.

Include:

- neighborhoods
- parks
- waterfronts
- cultural areas
- architectural areas
- food corridors
- walking destinations
- interesting streets
- historic areas
- hidden/less-touristy areas

Example conceptual candidates:

```text
Red Hook waterfront
Jackson Heights food walk
Inwood + Fort Tryon
Gowanus
Greenpoint waterfront
Cobble Hill + Brooklyn Heights
Astoria food + neighborhood walk
Bushwick creative walk
```

These are examples only.

The system should ultimately use structured candidate data.

Each candidate should have:

```typescript
type ExplorationCandidate = {
  id: string;
  name: string;
  center: {
    latitude: number;
    longitude: number;
  };

  tags: string[];

  estimatedDurationMinutes: number;

  estimatedWalkingKm: number;

  neighborhood: string;

  touristiness: number;

  safetyScore: number;

  noveltyPotential: number;
};
```

---

# 14. Candidate Generation

Start with a large NYC candidate pool.

Filter first:

1. Within allowed travel time
2. Appropriate duration
3. Appropriate walking distance
4. Not already visited
5. Not obviously unsuitable

Then score.

---

# 15. Recommendation Scoring

Implement a transparent scoring function.

Conceptually:

```text
score =
    preferenceMatch * 0.35
  + novelty * 0.20
  + walkingQuality * 0.15
  + routeQuality * 0.15
  + personalSimilarity * 0.15
```

Apply penalties:

```text
score -= travelPenalty
score -= alreadyVisitedPenalty
score -= touristinessPenalty
```

Weights should live in configuration rather than hard-coded throughout the app.

Example:

```typescript
type RecommendationWeights = {
  preferenceMatch: number;
  novelty: number;
  walkingQuality: number;
  routeQuality: number;
  personalSimilarity: number;
  travelPenalty: number;
  touristinessPenalty: number;
};
```

---

# 16. Personal Similarity

The system should infer:

> “You liked places similar to this.”

For V0, this can be based on tags.

Example:

User history:

```text
DUMBO
Brooklyn Heights
West Village
Greenpoint
```

These produce tags:

```text
waterfront
architecture
walking
historic
creative
food
```

Candidate:

```text
Red Hook
```

has:

```text
waterfront
historic
walking
creative
food
```

Therefore it receives a high personal similarity score.

Do not build embeddings or a vector database unless the simple system demonstrably fails.

---

# 17. Recommendation Result

Always return approximately three options.

Do not return 20 places.

Example:

```text
Your weekend picks

1. Red Hook Waterfront
91% match

2. Jackson Heights Food Walk
87% match

3. Inwood + Fort Tryon
82% match
```

Each result must explain WHY.

Example:

> You enjoy long walks and waterfront neighborhoods, and you haven't explored much of Red Hook yet.

Avoid generic AI-generated marketing language.

The reason must be grounded in actual user data.

---

# 18. Compare Experience

This is an important MVP feature.

Present two or three options visually.

Example:

```text
Which sounds better?

┌────────────────────┐
│ Red Hook            │
│ Waterfront          │
│                    │
│ 3h 15m             │
│ 5.8 km walking     │
│ 42 min away        │
│                    │
│ 🌊 Waterfront      │
│ 🎨 Creative        │
│ 🚶 Long walk       │
└────────────────────┘

          VS

┌────────────────────┐
│ Jackson Heights     │
│ Food Walk           │
│                    │
│ 3h                  │
│ 4.5 km walking     │
│ 35 min away        │
│                    │
│ 🍜 Food            │
│ 🏙 Neighborhood    │
│ 👀 Hidden gems     │
└────────────────────┘
```

Ask:

> Which sounds better?

Record the selection.

This is a recommendation signal.

---

# 19. Trip Detail

After choosing a recommendation:

Show:

- destination
- estimated total duration
- travel time
- walking distance
- route
- 3–5 suggested stops
- why this trip matches the user

Example:

```text
Red Hook Waterfront

3h 15m
42 min from your starting point
5.8 km walking

Route

Home
 ↓
Red Hook
 ↓
Waterfront
 ↓
Valentino Park
 ↓
Local food stop
 ↓
Home

Why we picked this:
You enjoy waterfront walks and creative neighborhoods,
and this is an area you haven't explored much.
```

Primary CTA:

> Start this trip

---

# 20. Tracking

Tracking must exist in V0.

Once enabled:

```text
Tracking: ON
```

Use background location appropriately.

Do not track every second.

Prefer battery-efficient location updates.

Normalize tracking events:

```typescript
type LocationPoint = {
  timestamp: string;
  latitude: number;
  longitude: number;
  accuracy?: number;
};
```

Then infer:

```text
Location points
      ↓
Movement segments
      ↓
Stops
      ↓
Visits
```

A Visit may be:

```typescript
type Visit = {
  source: "tracking";
  startTime: string;
  endTime: string;
  latitude: number;
  longitude: number;
  placeId?: string;
  confidence: number;
};
```

The user should NOT have to manually start/stop tracking for normal use.

---

# 21. Trip Feedback

After a completed exploration:

Ask:

> How was it?

Options:

- ❤️ Loved it
- 🙂 Good
- 😐 Okay
- 👎 Not for me

Then optionally:

> What did you like?

Selectable tags:

- Walking
- Neighborhood
- Food
- Architecture
- Waterfront
- Nature
- Quiet
- Lively
- Hidden gems

Do not force a long survey.

---

# 22. Learning From Feedback

Update the preference vector.

For example:

If the user chooses:

```text
Loved it
Waterfront
Walking
Neighborhood
```

Increase those dimensions.

If:

```text
Not for me
Touristy
Crowded
```

decrease those dimensions or increase negative penalties.

The system should become more personalized over time.

---

# 23. Data Architecture

Use a clean separation:

```text
Mobile App
   │
   ├── Photo ingestion
   ├── Location tracking
   ├── Map UI
   ├── Onboarding
   ├── Discovery UI
   └── Feedback
          │
          ▼
       Supabase
          │
   ┌──────┼─────────┐
   ▼      ▼         ▼
 Users   Visits   Preferences
          │
          ▼
    Recommendation
       Engine
          │
          ▼
    NYC Candidate DB
```

---

# 24. Important Privacy Requirement

This app deals with extremely sensitive personal location information.

Design privacy into the architecture.

Principles:

1. Do not upload raw photos unless necessary.
2. Prefer extracting metadata locally.
3. Do not store unnecessary raw GPS points forever.
4. Allow the user to delete history.
5. Explain what is being collected.
6. Do not expose location data publicly.
7. Do not add social functionality in V0.
8. Separate photo metadata from photo pixels.
9. Make background tracking opt-in.
10. Make it possible to turn tracking off.

---

# 25. Map Architecture

Create a map abstraction so that the rest of the application does not depend directly on MapKit or Google Maps.

Conceptually:

```typescript
interface PersonalMapController {
  showVisits(visits: Visit[]): void;
  showRecommendations(items: ExplorationCandidate[]): void;
  showRoute(route: Route): void;
  centerOnLocation(location: Location): void;
}
```

Do not let business logic live inside map rendering code.

The recommendation engine should not know whether the UI is MapKit or Google Maps.

---

# 26. MVP Navigation

Keep navigation extremely small.

Bottom tabs:

```text
Map
Discover
Profile
```

### Map

Personal map and recent history.

### Discover

Weekend recommendations.

### Profile

Only:

- preferences
- tracking status
- imported data
- privacy
- reset/delete data

Do not build a large settings system.

---

# 27. MVP Success Criteria

The MVP is successful if this complete flow works:

### New user

1. Opens app.
2. Grants photo access.
3. App finds geotagged photos.
4. Map shows their NYC history.
5. User completes 5–8 preference choices.
6. User chooses travel/time constraints.
7. App generates 3 recommendations.
8. Recommendations feel plausibly personalized.
9. User compares options.
10. User chooses one.
11. App generates a walking outing.
12. User enables tracking.
13. Tracking records the outing.
14. User rates the outing.
15. Preference model updates.

The key test is not technical completeness.

The key test is:

> **Does the recommendation feel surprisingly personal even on the first day?**

---

# 28. Development Order

Implement in this exact order.

## Milestone 1 — App shell

- React Native
- TypeScript
- navigation
- basic design system
- Supabase connection

## Milestone 2 — Map

- native-backed map
- current location
- NYC map
- basic markers
- visited locations

## Milestone 3 — Photo import

- permissions
- photo metadata extraction
- local processing
- clustering
- visit generation
- map visualization

## Milestone 4 — Preference onboarding

- 5–8 swipe/tap questions
- preference vector
- constraints

## Milestone 5 — NYC candidate data

- structured candidate dataset
- tags
- route metadata
- neighborhood metadata

## Milestone 6 — Recommendation engine

- filtering
- scoring
- top 3 recommendations
- explanation generation

## Milestone 7 — Compare

- side-by-side recommendation cards
- choice recording

## Milestone 8 — Tracking

- background location
- location points
- stop detection
- visit creation

## Milestone 9 — Feedback

- rating
- feedback tags
- preference updates

## Milestone 10 — Polish

- loading states
- empty states
- permission handling
- error handling
- battery considerations
- privacy controls

---

# 29. Engineering Principles

Do not over-engineer.

Prefer:

```text
simple data model
+
simple deterministic ranking
+
good UX
```

over:

```text
complex AI
+
vector database
+
agent architecture
+
microservices
```

The purpose of this MVP is product validation.

Build the architecture so that the recommendation engine can later be replaced by a more sophisticated model, but do not build that model now.

---

# 30. Definition of Done

Do not declare the MVP complete merely because all screens exist.

The developer must test the real end-to-end flow using real NYC data.

At minimum, test with:

- a real photo library containing geotagged NYC photos
- real location permissions
- real NYC routes
- real candidate places
- at least one complete walking outing

The final result should feel like a usable personal product, not a UI prototype.

---

# 31. First Implementation Target

Build the smallest end-to-end vertical slice first:

```text
Photo permission
      ↓
Extract 20–100 geotagged photos
      ↓
Cluster them
      ↓
Show clusters on native-backed map
      ↓
Ask 5 preference questions
      ↓
Load NYC candidates
      ↓
Score candidates
      ↓
Show 3 recommendations
```

Get this running before implementing the full tracking system.

Once this vertical slice works, add background tracking and feedback.

The priority is to get to the first moment where the user thinks:

> **“Wait, this actually knows where I've been and knows what kind of place I would want to go to.”**