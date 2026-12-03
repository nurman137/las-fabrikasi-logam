import * as THREE from "three";

/**
 * Manik las berupa deretan riak (elipsoid) ter-instance dengan atribut "heat" (0..1)
 * yang membuat riak terbaru tampak membara lalu mendingin.
 */
export function createBead(n, { metal = 0.75 } = {}) {
  const geo = new THREE.SphereGeometry(1, 20, 10);
  const heat = new THREE.InstancedBufferAttribute(new Float32Array(n), 1);
  geo.setAttribute("heat", heat);
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: metal, roughness: 0.32 });
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float heat;\nvarying float vHeat;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvHeat = heat;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vHeat;")
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        float h = clamp(vHeat, 0.0, 1.0);
        vec3 hc = mix(vec3(0.55, 0.04, 0.0), vec3(1.0, 0.45, 0.06), smoothstep(0.15, 0.55, h));
        hc = mix(hc, vec3(1.0, 0.93, 0.75), smoothstep(0.75, 1.0, h));
        totalEmissiveRadiance += hc * h * h * 6.0;`
      );
  };
  const mesh = new THREE.InstancedMesh(geo, mat, n);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
  mesh.count = 0;
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  return { mesh, heat };
}

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _s = new THREE.Vector3();
const _p = new THREE.Vector3();
const _e = new THREE.Euler();

/** Tempatkan riak ke-i. */
export function setRipple(mesh, i, x, y, z, len, h, halfW, yaw = 0) {
  _p.set(x, y, z);
  _q.setFromEuler(_e.set(0, yaw, 0));
  _s.set(len, h, halfW);
  _m.compose(_p, _q, _s);
  mesh.setMatrixAt(i, _m);
}
