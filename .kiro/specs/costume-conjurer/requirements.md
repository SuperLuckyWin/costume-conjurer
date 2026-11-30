# Requirements — Costume Conjurer (Kiroween 2026, Costume Contest)

## Introduction
Costume Conjurer is a zero-backend, single-page Halloween costume generator.
A visitor picks a vibe, party size, budget and effort level, and the app
conjures a complete, makeable costume plan: concept name, pieces with
estimated cost, DIY steps, makeup tips, colour palette and a "cursed twist".
Every result is reproducible from a shareable seed link, exportable as a
PNG card, and wrapped in a polished spooky UI (Costume Contest category:
"a haunting user interface that's polished and unforgettable").

## Glossary
- **Conjure**: generate one costume plan from the current inputs + a seed.
- **Seed**: integer driving the deterministic RNG; encoded in the URL hash.
- **Cursed twist**: an optional random complication that makes the costume
  weirder (e.g. "but it glows in the dark").
- **Card**: the rendered result panel, exportable as PNG via canvas.

## Requirements

### Requirement 1: Costume generation
**User Story:** As a Halloween party-goer, I want a complete costume plan
from a few taps, so I can stop scrolling and start making.

#### Acceptance Criteria
1. WHEN the user clicks "Conjure my costume" THEN the system SHALL display
   a costume plan containing: name, tagline, pieces list, DIY steps,
   makeup tip, colour palette, difficulty and estimated total cost.
2. WHEN inputs change and Conjure is pressed again THEN the system SHALL
   produce a plan consistent with the selected vibe, budget tier and
   effort level.
3. WHEN the same seed and inputs are used THEN the system SHALL produce
   the identical plan (deterministic generation).
4. WHEN the budget tier is "$0 DIY" THEN the system SHALL only list pieces
   marked as household / no-purchase items.
5. WHEN party size is "duo" or "group" THEN the system SHALL include a
   matching companion-role suggestion.

### Requirement 2: Shareable seed links
**User Story:** As a user who loves their conjured costume, I want a link
that reproduces it exactly, so I can send it to friends.

#### Acceptance Criteria
1. WHEN a plan is generated THEN the system SHALL encode its seed and
   inputs in the URL hash.
2. WHEN the page loads with a valid seed hash THEN the system SHALL
   regenerate and display that exact plan without user input.
3. WHEN the hash is missing or invalid THEN the system SHALL show the
   default landing state (no crash, no blank card).

### Requirement 3: PNG card export
**User Story:** As a user, I want to save my costume as an image, so I can
share it in a group chat.

#### Acceptance Criteria
1. WHEN the user clicks "Save as image" THEN the system SHALL render the
   current plan onto a canvas and trigger a PNG download.
2. WHEN rendering THEN the PNG SHALL contain the costume name, top pieces
   and the palette (legible at 1080×1350).
3. WHEN no plan has been generated yet THEN the button SHALL be disabled.

### Requirement 4: Preset gallery
**User Story:** As an undecided user, I want one-tap iconic costumes, so I
can start from something proven.

#### Acceptance Criteria
1. WHEN the page loads THEN the system SHALL show at least 6 preset
   costumes.
2. WHEN a preset is clicked THEN the system SHALL load its plan into the
   result card immediately.

### Requirement 5: Spooky polished UI (Costume Contest)
**User Story:** As a judge, I want the interface itself to feel like
Halloween, so the design supports the function instead of decorating it.

#### Acceptance Criteria
1. WHEN the page loads THEN the system SHALL present a dark Halloween
   theme (near-black background, pumpkin orange + ghost purple accents)
   with animated ambient elements (floating ghosts, flickering pumpkin).
2. WHEN the user toggles ambience THEN the system SHALL play/stop a
   synthesized spooky soundscape (WebAudio only, no copyrighted audio).
3. WHEN viewed on a 360px-wide viewport THEN the system SHALL remain
   usable with no horizontal overflow.

### Requirement 6: Zero-cost, zero-backend operation
**User Story:** As the maintainer, I want the app to run anywhere static
files can be served, so there is no server bill and no key to leak.

#### Acceptance Criteria
1. WHEN served from any static host (or opened as a file) THEN the app
   SHALL work with no network requests other than the page assets.
2. WHEN the generator logic is executed under Node THEN the system SHALL
   pass its unit tests (determinism, data integrity, budget rules).
