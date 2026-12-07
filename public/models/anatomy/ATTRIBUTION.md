# SVASTHA 3D Anatomical Asset Attribution & Licenses

SVASTHA uses locally bundled, open-licensed 3D anatomical models. No proprietary or unlicensed assets are used, and no flat images are substituted for 3D geometry.

## 1. Male Anatomical Model (`male-anatomy.glb`)
- **Upstream Dataset:** BodyParts3D 4.0, © The Database Center for Life Science (DBCLS)
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **License Notice:** https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html
- **Citation:** Mitsuhashi et al. (2009), *BodyParts3D: 3D structure database for anatomical concepts*, Nucleic Acids Research. https://doi.org/10.1093/nar/gkn613
- **Adapted Distribution:** Processed from the meter/Y-up normalized BodyParts3D 4.0 mesh archive curated by `ImliStack/Body-Atlas-3D` (CC BY 4.0).
- **Modifications for SVASTHA:**
  - Grouped individual anatomical meshes into 33 selectable semantic meshes covering the 7 physiological systems (Muscular split left/right, Skeletal split left/right/axial, Nervous, Cardiovascular, Respiratory, Digestive, Urinary) plus the outer skin surface.
  - Supplemented the male thoracic lung lobes and vertebral spinal cord segments from the aligned HuBMAP/BodyParts3D reference so respiratory and neural layers remain complete.
  - Applied bounded Meshoptimizer triangle simplification for smooth 60 FPS browser rendering.

## 2. Female Anatomical Model (`female-anatomy.glb`)
- **Upstream Dataset:** Human Reference Atlas (HuBMAP) — 3D Reference Organ Assembly (`united-female` v1.5, CC BY 4.0) supplemented with BodyParts3D 4.0 skeletal/muscular structures (© DBCLS, CC BY 4.0).
- **Source Reference:** https://cdn.humanatlas.io/digital-objects/ref-organ/united-female/v1.5/
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Modifications for SVASTHA:**
  - Grouped into 34 selectable semantic meshes (Muscular left/right, Skeletal left/right/axial, 13 named internal organs, arterial/venous vessels, peripheral nerves, and outer body skin).
  - Applied Meshoptimizer triangle simplification for real-time WebGL performance.

## 3. Neutral Anatomical Model
- Uses the non-reproductive BodyParts3D 4.0 anatomical reference (`male-anatomy.glb` geometry with balanced neutral frame scaling and neutral matte-ivory surface rendering) as a non-gender-specific educational representation.

## 4. Rigged Biomechanical Gait Model (`xbot-rigged.glb`)
- **Source:** Three.js official example assets (`Xbot.glb`) — https://github.com/mrdoob/three.js
- **License:** MIT License
- **Usage:** Provides skinned bone hierarchy and genuine `idle` and `walk` skeletal animation clips for Task 6 biomechanical joint movement (shoulders, elbows, hips, knees).

*Educational Disclaimer: All 3D models are reference anatomical visualizations for lifestyle-to-physiology education and are not clinical scans or diagnostic reconstructions.*
