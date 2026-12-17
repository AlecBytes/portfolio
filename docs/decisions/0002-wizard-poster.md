# 0002 · Keep the graduation wizard visible while 3D loads

**Accepted · Retrospective · Original decision date unknown**

## Context

The graduation wizard anchors the homepage introduction. A live model depends on WebGL, scripts, the model file and environment assets. Any of these may be slow or unavailable.

## Decision

[PR #13](https://github.com/AlecBytes/portfolio/pull/13) retained the animated wizard in the split hero. [HeroWizard](../../src/components/home/HeroWizard.jsx) eagerly renders a still and dynamically loads [HeroCanvas](../../src/components/home/HeroCanvas.jsx) in the browser. The canvas probes WebGL. The [wizard](../../src/components/models/Wizard.jsx) signals readiness for the fade. The error boundary restores the still on render failure.

## Rationale and evidence

The PR describes deferring Three.js and keeping the same visual when 3D fails. It records browser checks with WebGL disabled and model or environment requests blocked.

## Consequences

A new model requires a matching poster. Test both successful loading and failure, including scrolling over the stage. Keep the [reduced-motion behavior](../features/presentation.md) independent of WebGL availability. Other pages do not inherit this fallback automatically.
