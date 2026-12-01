# LIFE STUDIO Core Architecture — v0.1.0

## Purpose
LIFE STUDIO is one multiscale computational-biology environment. Individual studios are modules over shared biological identities, simulation contracts, provenance and research workflows. A studio must not invent an incompatible private representation of a cell, molecule, tissue or organ.

## Multiscale biological object model
Atom → Molecule → Macromolecule → Molecular complex → Organelle → Cell → Tissue → Organ → Organ system → Organism

This is a navigation and modelling scale, not a claim that every entity has exactly one parent or that biological relationships are strictly linear. Parent and child references are arrays. Cross-scale processes are represented separately with participant IDs.

Every entity has a stable ID, name, scale, kind, description, explicit relationships, typed attributes, tags, origin and version. Units belong in Quantity values rather than being inferred. Origins distinguish curated references, user-defined content, synthetic models and imported datasets. The starter catalogue is an architectural sample, not an exhaustive ontology.

## Shared simulation core
A SimulationModel declares a stable ID and version, numeric parameters, numeric initial state and a pure step function. runSimulation validates inputs, advances fixed time steps, captures the initial state and subsequent snapshots, enforces a 100,000-step ceiling and attaches engine/model versions, inputs, assumptions and timestamps. It is a deterministic fixed-step CPU runner, not a spatial, stochastic, GPU or multi-physics solver.

The included two-compartment exchange example is dimensionless and exists to test the shared engine. It is not an alveolar, blood, cell or patient model.

## Module boundaries
- Core domain: biological types, registry, process contracts, provenance and simulation interfaces.
- Scientific engines: pure calculations and model-specific step functions; no UI dependencies.
- Studios: user interfaces that select shared entities and execute registered models.
- Research workbench: experiments, datasets, notebooks, citations, model versions and exports.
- Persistence adapters: local-first now; future database adapters must preserve schema versions and provenance.

The host shell is LIFE STUDIO itself. Cell Studio is the first interactive domain workspace; Respiratory is a later physiology studio, not the platform's centre. The Cell Studio prototype currently renders a generic eukaryotic cell and exposes selectable structures, X-ray styling, animation playback and a staged construction sequence. It is not yet a complete cell editor or a validated spatial simulation.

## Validation and integrity
- Entity IDs must be unique within a registry.
- Parent/child links must be reciprocal and resolve to existing entities.
- Process participants must resolve to registered entities.
- Model parameters and states must be finite.
- Simulation duration and time step must be positive and bounded.
- Every output retains model version, engine version, input parameters and assumptions.
- Synthetic outputs must never be labelled as real observations.
- No model is intended for diagnosis or treatment decisions.

## Next engineering stages
1. Add model registry and capability metadata.
2. Add event scheduling, checkpoints, cancellation and resumable runs.
3. Add dimensional quantities and unit conversion validation.
4. Add spatial and stochastic backends as separately tested engines.
5. Migrate respiratory calculations to shared contracts.
6. Build Cell, Molecular, Tissue and Organ studios over the same shared layers.
7. Add dataset ingestion with licences, provenance and quality checks.
