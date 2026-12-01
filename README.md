# LIFE STUDIO — Multiscale Computational Biology

A unified multiscale computational-biology environment. Cell Studio is the first interactive world; respiratory physiology is one domain studio within the larger platform.

**Repository:** `begumjasminara137-cell/life-studio-respiratory`  
**Current version:** `0.3.0`  
**Implementation status:** Initial interactive research build

## What is included

- A responsive React + TypeScript application shell.
- A shared multiscale biological object model spanning atoms through organisms.
- A validated biological entity/process registry with reciprocal hierarchy checks.
- A deterministic fixed-step simulation core with snapshots, bounded execution, scheduled events, resumable checkpoints and model/engine provenance.
- An in-memory simulation model registry with stable IDs, versions, domain filtering and metadata discovery.
- A dimensional unit registry with validated conversions for pressure, volume, time, length, mass, amount, concentration, flow and temperature.
- A LIFE STUDIO Core explorer for browsing the shared catalogue and running a dimensionless engine demonstration.
- An animated 3D Cell Studio with selectable organelles, a universal inspector, X-ray view, playback controls and a staged cell-construction workspace.\n- A shared cell/organelle catalogue covering nucleus, mitochondria, Golgi apparatus, endoplasmic reticulum, ribosomes, lysosomes, plasma membrane and cytoplasm.\n- A 3D schematic of the trachea and lungs, animated with a breathing-rate control.
- Interactive respiratory parameter sliders.
- A typed, validated physiology engine.
- A dynamic single-compartment breathing-cycle model with volume, airflow and pressure-component traces.
- A normalised alveolar diffusion explorer based on the proportional form of Fick's law.
- Minute ventilation and alveolar ventilation calculations.
- Inspired oxygen partial pressure and a simplified alveolar oxygen estimate.
- Anatomy, breathing mechanics, gas-exchange, experiment and methods views.
- Exploratory compliance, airway-resistance and inspiratory-time controls.
- Adjustable capillary pressure gradients and relative membrane surface area, thickness and permeability.
- Session-level experiment snapshots saved in browser-local storage.
- Versioned JSON export of experiment parameters, outputs and model status.
- Unit tests and a GitHub Actions quality workflow.

## Scientific model

The initial engine implements:

- Minute ventilation: `V̇E = VT × f`
- Alveolar ventilation: `V̇A = (VT − VD) × f`
- Humidified inspired oxygen pressure: `PIO2 = FiO2 × (Patm − PH2O)`
- Simplified alveolar gas equation: `PAO2 ≈ PIO2 − PaCO2 / R`

The alveolar gas equation uses arterial CO2 pressure as an approximation of alveolar CO2 pressure. The model does not represent regional ventilation-perfusion differences, shunt, diffusion limitation, haemoglobin binding or systemic oxygen delivery.

All initial values are illustrative demonstration inputs. Outputs are educational approximations, not clinical measurements, diagnostic results or treatment guidance. Read [the scientific model notes](docs/scientific-models.md) before extending the equations.

## Technology

- React 19
- TypeScript
- Vite 8
- Three.js
- React Three Fiber
- Vitest

The React Three Fiber stable 9.x line is paired with React 19. The application uses a simple procedural 3D schematic rather than claiming to provide a validated anatomical atlas.

## Run locally

Requirements: Node.js 20.19+ (or a compatible current Node 22 release) and npm.

```bash
git clone https://github.com/begumjasminara137-cell/life-studio-respiratory.git
cd life-studio-respiratory
npm install
npm run dev
```

Open the local URL printed by Vite.

## Verify

```bash
npm run typecheck
npm test
npm run build
```

## Project structure

```text
src/
  App.tsx
  components/
    FoundationPage.tsx
    FlowWave.tsx
    MetricCard.tsx
    ParameterSlider.tsx
    RespiratoryScene.tsx
    MechanicsLab.tsx
    DiffusionLab.tsx
  data/
    biologicalCatalog.ts
    defaultParameters.ts
  engine/
    biologicalRegistry.ts
    biologicalRegistry.test.ts
    simulationEngine.ts
    simulationEngine.test.ts
    respiratoryEngine.ts
    respiratoryEngine.test.ts
    validation.ts
  types/
    biology.ts
    simulation.ts
    respiratory.ts
    mechanics.ts
    experiments.ts
  storage/
    experimentStorage.ts
    experimentStorage.test.ts
  styles.css
docs/
  life-studio-core.md
  architecture.md
  scientific-models.md
.github/
  workflows/quality.yml
```

See [architecture notes](docs/architecture.md) for the intended LIFE STUDIO integration boundaries.

## Current limitations

- Experiment records are stored locally in the browser and can be exported as JSON. They are not synchronised across devices.
- The 3D anatomy is a stylised schematic and is not to scale.
- The gas-exchange diagram is conceptual. The diffusion explorer calculates dimensionless relative indices, not physical gas-transfer rates or spatial diffusion.
- No real patient data is collected or stored.
- No LIFE STUDIO parent-platform integration has been implemented yet.

## Planned next milestones

1. Persistent experiment records with export and provenance.
2. Anatomical layer selection and labelled airway branching.
3. Extend the current idealised pressure, volume and airflow model with separately documented mechanics modules.
4. Alveolar-capillary diffusion model with explicit assumptions.
5. Pulmonary circulation and haemoglobin transport modules.
6. Public-data import with dataset licences and provenance.
7. Shared LIFE STUDIO biological object and simulation contracts.

## Scientific integrity

Every model output must remain distinguishable from real observations. Equations, units, assumptions, model version and data provenance must be documented. This educational software must not be used for clinical decisions.

## Licence

MIT. See [LICENSE](LICENSE).

## LIFE STUDIO shared core (v0.2.0)

The Core navigation view exposes the universal biological object catalogue, multiscale hierarchy and process participants. The registry checks unique identifiers, reciprocal parent/child relationships and process references. The shared simulation runner records time snapshots and provenance while rejecting non-finite state values and excessive step counts. See [the core architecture specification](docs/life-studio-core.md). This is the first shared foundation milestone; the existing respiratory calculations have not yet all been migrated to the new generic simulation contracts.

## Simulation engine v0.2.0

The shared runner now supports scheduled state events, periodic/final checkpoints and resuming from a checkpoint with matching model identity, version and parameter values. Model discovery is handled by an in-memory registry. See [simulation engine documentation](docs/simulation-engine.md) for behaviour and limitations. This remains a deterministic scalar-state CPU engine; it is not a spatial, stochastic or clinical simulator.

The shared unit conversion layer is documented in [simulation engine and unit notes](docs/simulation-engine.md). Model parameters are not yet dimensionally enforced throughout all simulation functions.
