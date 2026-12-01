# LIFE STUDIO Simulation Engine v0.2.0

## Model registry
The model registry stores versioned models under stable IDs and supports retrieval, domain filtering and metadata discovery. Duplicate IDs and non-finite parameters or initial states are rejected. It currently runs in memory; it is not a remote model marketplace or persistent database.

## Execution
The runner uses deterministic fixed time steps on the CPU. It validates duration, step size and numeric state, caps a run at 100,000 steps, and records an initial snapshot plus each subsequent state. Model step functions should be pure: no network, browser state, random global state or UI side effects.

## Scheduled events
A run may supply events with a stable ID, simulation time and pure state transformation. Events are sorted by time and then ID, and applied once at their scheduled simulation time. The runner subdivides a time step when necessary to land exactly on an event time. Applied event IDs are recorded in the run and checkpoints. Event callbacks are executable code, so only trusted application-defined models/events should be run; do not execute arbitrary imported scripts.

## Checkpoints and resuming
The engine can emit checkpoints periodically and at completion. A checkpoint includes schema version, model identity/version, engine version, simulation time, state, completed event IDs and creation timestamp. Resuming requires an exact model ID and version match. The caller supplies the remaining duration; a run starting at checkpoint time t with duration d ends at t+d.

Checkpoints are currently in-memory data structures. Durable storage, schema migration and checkpoint signing are not implemented. The current resume path assumes the same parameter set and event definitions are supplied; applications should preserve those alongside the checkpoint for reproducibility.

## Limitations
This is an extensible deterministic scalar-state runner, not a general-purpose numerical solver. It does not yet implement spatial meshes, differential-equation solvers, stochastic processes, parallel/GPU execution, unit-aware arithmetic inside model calculations, cancellation or asynchronous streaming. Model validity depends on the scientific implementation and evidence; passing software tests does not validate biological accuracy. Never use its outputs for clinical decisions.

## Dimensional units and parameter metadata

A central unit registry supports conversions for pressure, volume, time, length, mass, amount, concentration, volume flow and temperature. Each unit declares a physical dimension, scale to a base unit and affine offset. Conversion rejects unknown units and cross-dimension operations.

Models may now declare a `parameterSchema` alongside their numeric parameter values. Each definition identifies a parameter key, label, unit, physical dimension and optional numeric bounds. Registration checks that the parameter exists, the unit is known, the unit dimension matches the declared dimension, and the configured value falls within the declared bounds. Duplicate and malformed definitions are rejected. The model registry includes this metadata in its model descriptors.

This is a metadata and registration-time validation layer, not yet unit-aware arithmetic: model step functions still receive ordinary numbers. The application must use explicit conversions and scientifically consistent units inside calculations until dimensional quantities are integrated into the solver.
