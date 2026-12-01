# Respiratory model: equations and limitations

## Model classification

The current engine returns results with the status `SIMPLIFIED_MODEL`. It is a teaching and exploration model. It is not a patient-specific physiological model, diagnostic system, treatment guide, or medical device.

## Inputs

| Symbol / field | Meaning | Unit |
|---|---|---|
| VT / `tidalVolumeMl` | Tidal volume | mL/breath |
| f / `respiratoryRatePerMin` | Respiratory frequency | breaths/min |
| VD / `deadSpaceMl` | Physiological dead-space volume | mL/breath |
| FiO2 / `inspiredOxygenFraction` | Inspired oxygen fraction | dimensionless |
| Patm / `atmosphericPressureMmHg` | Ambient barometric pressure | mmHg |
| PH2O / `waterVapourPressureMmHg` | Water-vapour pressure | mmHg |
| PaCO2 / `arterialCO2MmHg` | Arterial carbon-dioxide partial pressure | mmHg |
| R / `respiratoryQuotient` | Respiratory quotient | dimensionless |

The values shown when the app first opens are illustrative demonstration inputs. They are not measurements from a person and are not presented as clinical reference values.

## Equations implemented

### Minute ventilation

`V̇E = VT × f`

The engine multiplies tidal volume by respiratory frequency and divides by 1,000 to convert mL/min to L/min.

### Alveolar ventilation

`V̇A = (VT − VD) × f`

The engine subtracts the supplied physiological dead-space volume from tidal volume before multiplying by respiratory frequency. The result is converted from mL/min to L/min.

### Humidified inspired oxygen partial pressure

`PIO2 = FiO2 × (Patm − PH2O)`

This represents the inspired oxygen partial pressure after accounting for water vapour in the conducting airways.

### Simplified alveolar gas equation

`PAO2 ≈ PIO2 − PaCO2 / R`

The engine uses arterial carbon-dioxide pressure as an approximation of alveolar carbon-dioxide pressure. This is a simplified steady-state representation.

## Assumptions

- Inspired gas composition is treated as uniform.
- The model assumes steady-state conditions for the simplified alveolar gas equation.
- PaCO2 is used as an approximation of PACO2.
- Ventilation-perfusion variation between lung regions is not represented.
- Shunt, diffusion limitation, haemoglobin binding, cardiac output, metabolic rate and tissue oxygen extraction are not modelled.
- The airway and lung illustration is schematic and not a scale-accurate anatomical atlas.

## Interpretation rules

1. Never describe a computed result as a real observation.
2. Store the exact parameter set with every experiment record.
3. Record model version and assumptions when persistent experiment storage is implemented.
4. Do not use the app to assess symptoms, diagnose a condition, choose treatment or make clinical decisions.
5. Before adding a new equation, document its source, assumptions, units and tests.

## Planned extensions

- Regional ventilation and perfusion compartments.
- Gas diffusion with explicit membrane and surface-area parameters.
- Oxygen-haemoglobin dissociation as a separate documented model.
- CO2 carriage compartments.
- Pulmonary circulation and cardiac output coupling.
- Model calibration against appropriately licensed, documented research datasets.

Each extension must be independently tested and must retain a clear distinction between observations and simulated outputs.


## Dynamic breathing-cycle model (added in v0.1 development)

The breathing mechanics lab generates one idealised cycle using a prescribed half-cosine volume waveform.

Let:
- (T = 60/f) be the cycle duration in seconds;
- (T_i = alpha T) be the inspiratory duration;
- (T_e = T - T_i) be the expiratory duration;
- (V_T) be tidal volume converted to litres.

During inspiration, for (0 leq t < T_i):

`V(t) = VT / 2 × [1 − cos(πt / Ti)]`

`Flow(t) = dV/dt = VTπ / (2Ti) × sin(πt / Ti)`

During expiration, for (Ti leq t leq T), with (u = (t - Ti) / Te):

`V(t) = VT / 2 × [1 + cos(πu)]`

`Flow(t) = dV/dt = −VTπ / (2Te) × sin(πu)`

The sign convention is positive for inspiration and negative for expiration.

The single-compartment mechanical components are:

`Pelastic = V / C`

`Presistive = R × Flow`

`Pmodel = Pelastic + Presistive`

where compliance (C) is in L/cmH2O and resistance (R) is in cmH2O/(L/s).

### Important interpretation

This is a prescribed-waveform educational model. It calculates a pressure component needed under constant, linear compliance and resistance assumptions. It does not solve a complete respiratory mechanics differential equation and does not represent measured alveolar pressure, pleural pressure, airway pressure, muscle pressure or patient-specific physiology.

The waveform is generated from the selected tidal volume and respiratory rate. Compliance and resistance change the modelled pressure components, not the prescribed volume waveform.

The output must therefore be described as an **idealised single-compartment model**, not a realistic patient simulation. All settings are exploratory values, not clinical reference ranges.


## Experiment record provenance

Each recorded run stores the parameter set, calculation outputs, model status, assumptions, creation timestamp and model version. Export files use schema version 1. A future schema change should include an explicit migration path rather than silently changing the meaning of existing fields.

Stored experiments are model snapshots, not medical records or observations from people. Browser-local storage is not a secure clinical data repository.


## Normalised alveolar diffusion explorer

The gas-exchange page includes a dimensionless comparison based on the proportional form of Fick's law:

`Transfer ∝ (permeability × surface area / barrier thickness) × pressure gradient`

For the explorer, permeability, surface area and membrane thickness are entered as relative factors against a hypothetical baseline of 1. The signed pressure gradients are:

- Oxygen: `alveolar PO2 − incoming capillary PO2`
- Carbon dioxide: `incoming capillary PCO2 − alveolar PCO2`

The model calculates a dimensionless index:

`Index = (relative permeability × relative surface area / relative thickness) × (absolute gradient / reference gradient)`

The reference gradient is 60 mmHg for the oxygen comparison and 6 mmHg for the carbon-dioxide comparison. These are normalisation constants for the interface, not asserted clinical reference ranges. Each gas index is compared only with its own reference scenario and the two indices must not be compared as absolute rates.

### Pressure-domain handling

The engine marks the pressure domain invalid if any entered or derived partial pressure is negative. It retains the signed gradient for transparency, but users must not interpret an index from an invalid pressure domain as a physical result.

### Limitations

The model does not calculate mL/min of gas transfer, diffusion capacity, oxygen delivery, clinical impairment or patient outcome. It omits molecular-specific diffusion coefficients, gas solubility, blood chemistry, haemoglobin binding, capillary transit, regional ventilation-perfusion variation and tissue metabolism. The permeability, area and thickness controls are relative exploratory factors only.
