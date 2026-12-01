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
