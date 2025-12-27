// components/valentines/utils/objLoader.js

/**
 * Load a 3D .OBJ model from the public directory
 * @param {THREE} THREE - Three.js library
 * @param {string} modelPath - Path to .obj file (relative to public/)
 * @param {THREE.Material} material - Material to apply to the model
 * @returns {Promise<THREE.Object3D>} Loaded 3D object
 */
export async function loadObjModel(THREE, modelPath, material) {
    // Dynamically import OBJLoader
    const { OBJLoader } = await import('three/examples/jsm/loaders/OBJLoader.js');

    return new Promise((resolve, reject) => {
        const loader = new OBJLoader();

        console.log('🎨 Loading 3D heart model from:', modelPath);
        console.log('Full URL would be:', window.location.origin + modelPath);

        loader.load(
            modelPath,

            // Success callback
            (object) => {
                console.log('✅ Heart model loaded successfully!');
                console.log('Loaded object:', object);
                console.log('Object children:', object.children);

                // Apply material to all meshes in the object
                object.traverse((child) => {
                    if (child.isMesh) {
                        console.log('📦 Applying material to mesh:', child.name || 'unnamed');
                        child.material = material;
                        child.castShadow = true;
                        child.receiveShadow = true;
                    }
                });

                // Center the object
                const bbox = new THREE.Box3().setFromObject(object);
                const center = bbox.getCenter(new THREE.Vector3());
                console.log('📍 Bounding box center:', center);
                object.position.sub(center);

                resolve(object);
            },

            // Progress callback
            (xhr) => {
                const percentComplete = (xhr.loaded / xhr.total) * 100;
                console.log(`📦 Loading: ${percentComplete.toFixed(2)}% (${xhr.loaded}/${xhr.total} bytes)`);
            },

            // Error callback
            (error) => {
                console.error('❌ Error loading heart model:', error);
                console.error('Error message:', error.message);
                console.error('Trying to load from:', modelPath);
                reject(error);
            }
        );
    });
}

/**
 * Create fallback procedural heart if .obj fails to load
 * @param {THREE} THREE - Three.js library
 * @returns {THREE.ExtrudeGeometry} Procedural heart geometry
 */
export function createFallbackHeart(THREE) {
    console.log('⚠️ Using fallback procedural heart');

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
}