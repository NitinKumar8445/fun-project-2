// components/valentines/utils/heartGeometry.js

/**
 * Creates a 3D heart shape using Three.js
 * @param {THREE} THREE - Three.js library
 * @returns {THREE.ExtrudeGeometry} Heart geometry
 */
export const createHeartGeometry = (THREE) => {
  const heartShape = new THREE.Shape();
  const x = 0, y = 0;
  
  heartShape.moveTo(x + 5, y + 5);
  heartShape.bezierCurveTo(x + 5, y + 5, x + 4, y, x, y);
  heartShape.bezierCurveTo(x - 6, y, x - 6, y + 7, x - 6, y + 7);
  heartShape.bezierCurveTo(x - 6, y + 11, x - 3, y + 15.4, x + 5, y + 19);
  heartShape.bezierCurveTo(x + 12, y + 15.4, x + 16, y + 11, x + 16, y + 7);
  heartShape.bezierCurveTo(x + 16, y + 7, x + 16, y, x + 10, y);
  heartShape.bezierCurveTo(x + 7, y, x + 5, y + 5, x + 5, y + 5);

  const extrudeSettings = {
    depth: 4,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 2,
    bevelSize: 1,
    bevelThickness: 1
  };

  return new THREE.ExtrudeGeometry(heartShape, extrudeSettings);
};

/**
 * Calculate appropriate heart scale based on screen size
 * @param {THREE.Camera} camera - Three.js camera
 * @param {THREE.Mesh} heartMesh - Heart mesh object
 */
export const calculateHeartScale = (camera, heartMesh, THREE) => {
  if (!heartMesh) return;

  const bbox = new THREE.Box3().setFromObject(heartMesh);
  const size = bbox.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z);

  const distance = Math.abs(camera.position.z - (heartMesh.position.z || 0)) || 1;
  const fov = camera.fov * Math.PI / 180;
  const frustumHeight = 2 * distance * Math.tan(fov / 2);

  // Responsive sizing based on screen width
  let targetFraction;
  if (window.innerWidth < 480) {
    targetFraction = 0.4;
  } else if (window.innerWidth < 768) {
    targetFraction = 0.4;
  } else if (window.innerWidth < 1024) {
    targetFraction = 0.5;
  } else {
    targetFraction = 0.5;
  }

  const desired = frustumHeight * targetFraction;

  if (maxDim > 0) {
    const scaleFactor = desired / maxDim;
    heartMesh.scale.setScalar(scaleFactor);
    heartMesh.userData.baseScale = heartMesh.scale.x;
  }
};