# Application architecture

## Current implementation

The application is a Vite + React + TypeScript single-page application.

- `src/App.tsx`: application shell, navigation, state and current studio views.
- `src/components/`: reusable metric, parameter, waveform and 3D scene components.
- `src/data/defaultParameters.ts`: illustrative initial parameters and slider metadata.
- `src/engine/`: pure physiology calculations and input validation.
- `src/types/`: shared TypeScript contracts.
- `docs/`: scientific and engineering documentation.
- `.github/workflows/quality.yml`: type-check, tests and production build.

## Dependency boundaries

The physiology engine is independent of React and Three.js. It accepts typed parameter objects and returns typed results. The UI calls the engine and presents its outputs.

The 3D scene is a visual representation only. It must not become the source of physiological calculations.

## Planned LIFE STUDIO integration

The respiratory module should eventually consume shared LIFE STUDIO contracts for:

- biological object identity and classification;
- experiment and model provenance;
- simulation snapshots and version history;
- dataset references and licences;
- shared object selection and navigation.

These integration points are planned. They are not yet connected to the TanvirOS or LIFE STUDIO repositories.

## Engineering rules

- Keep calculation functions pure where practical.
- Validate inputs at the engine boundary.
- Express units in field names or explicit metadata.
- Keep UI components separate from scientific calculations.
- Add unit tests for each equation and boundary condition.
- Preserve model status, assumptions and parameter sets with results.
- Never silently reinterpret a real dataset as synthetic data or vice versa.


## Experiment persistence

Experiment snapshots are stored in browser `localStorage` under a versioned application key. The storage adapter is isolated in `src/storage/experimentStorage.ts` so it can later be replaced or extended by a LIFE STUDIO persistence service.

The JSON export includes:
- export schema version;
- application identifier and export timestamp;
- experiment IDs and timestamps;
- the exact respiratory parameter set;
- calculated outputs, units, model status and assumptions;
- model version.

Local browser storage is device/browser-specific and may be cleared by the user or browser. JSON export is the portable backup mechanism in this milestone. No cloud synchronisation or patient-data collection is implemented.


## Gas diffusion model

`src/engine/diffusionEngine.ts` implements a pure normalised Fick-law comparison. `src/components/DiffusionLab.tsx` provides exploratory input controls and presents direction, signed pressure gradient and a dimensionless relative index. It is intentionally not a gas-transfer-rate calculator.

The engine is independent from React. The component receives the current simplified alveolar oxygen estimate and uses arterial CO2 pressure as the documented approximation for alveolar CO2 pressure.


## Shared LIFE STUDIO domain core

The platform-wide object model and deterministic simulation runner are defined in `src/types/biology.ts`, `src/types/simulation.ts`, `src/engine/biologicalRegistry.ts` and `src/engine/simulationEngine.ts`. The starter catalogue lives in `src/data/biologicalCatalog.ts`. The Core view is a read-only explorer over these contracts. The respiratory module remains the first domain studio, but a full migration of its existing calculations into the generic simulation interface is a separate integration milestone. The core architecture, validation rules and current limitations are documented in `docs/life-studio-core.md`.
