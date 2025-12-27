// components/valentines/StarryBackground.jsx
'use client';

import { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { STAR_CONFIG, COLORS } from '../utils/constants';
import { calculateHeartScale } from '../utils/heartGeometry';
import { loadObjModel, createFallbackHeart } from '../utils/objLoader';

/**
 * 3D starry sky with animated rotating heart (loaded from .obj file)
 */
const StarryBackground = forwardRef(({
    onMouseDown,
    onMouseMove,
    onMouseUp,
    onMouseLeave,
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    onClick,
    userRotationYRef,
    autoRotateRef
}, ref) => {
    const canvasRef = useRef(null);
    const sceneRef = useRef(null);
    const cameraRef = useRef(null);
    const rendererRef = useRef(null);
    const heartMeshRef = useRef(null);
    const starFieldRef = useRef(null);
    const animationFrameRef = useRef(null);
    const lightsRef = useRef([]);
    const timeRef = useRef(0);

    // Expose heart mesh and celebration method to parent
    useImperativeHandle(ref, () => ({
        heartMesh: heartMeshRef.current,
        startCelebration: () => {
            if (!heartMeshRef.current?.material) return;

            // Get the material (handle both single material and material array)
            const materials = Array.isArray(heartMeshRef.current.material)
                ? heartMeshRef.current.material
                : [heartMeshRef.current.material];

            materials.forEach(mat => {
                if (mat.emissive) mat.emissiveIntensity = 0.8;
            });

            const interval = setInterval(() => {
                materials.forEach(mat => {
                    if (mat.emissive) {
                        mat.emissiveIntensity = 0.3 + Math.random() * 0.5;
                    }
                });
            }, 100);

            setTimeout(() => {
                clearInterval(interval);
                materials.forEach(mat => {
                    if (mat.emissive) mat.emissiveIntensity = 0.5;
                });
            }, 6000);
        }
    }));

    useEffect(() => {
        let THREE;
        let isMounted = true;

        const initThree = async () => {
            THREE = await import('three');

            if (!isMounted) return;

            const canvas = canvasRef.current;
            if (!canvas) return;

            // Setup renderer
            const renderer = new THREE.WebGLRenderer({ canvas, alpha: true });
            renderer.setPixelRatio(window.devicePixelRatio || 1);
            renderer.setSize(window.innerWidth, window.innerHeight);
            rendererRef.current = renderer;

            // Setup scene
            const scene = new THREE.Scene();
            sceneRef.current = scene;

            // Setup camera
            const camera = new THREE.PerspectiveCamera(
                75,
                window.innerWidth / window.innerHeight,
                0.1,
                1000
            );
            camera.position.z = 50;
            camera.lookAt(0, 0, 0);
            cameraRef.current = camera;

            // Create starry sky
            const starsGeometry = new THREE.BufferGeometry();
            const positions = new Float32Array(STAR_CONFIG.count * 3);
            const colors = new Float32Array(STAR_CONFIG.count * 3);
            const sizes = new Float32Array(STAR_CONFIG.count);

            for (let i = 0; i < STAR_CONFIG.count; i++) {
                const i3 = i * 3;
                const radius = STAR_CONFIG.minRadius + Math.random() * STAR_CONFIG.maxRadius;
                const theta = Math.random() * Math.PI * 2;
                const phi = Math.acos((Math.random() * 2) - 1);

                positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
                positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
                positions[i3 + 2] = radius * Math.cos(phi);

                const colorVariation = Math.random();
                if (colorVariation > 0.95) {
                    colors[i3] = 0.8;
                    colors[i3 + 1] = 0.9;
                    colors[i3 + 2] = 1;
                } else if (colorVariation > 0.9) {
                    colors[i3] = 1;
                    colors[i3 + 1] = 0.95;
                    colors[i3 + 2] = 0.85;
                } else {
                    colors[i3] = 1;
                    colors[i3 + 1] = 1;
                    colors[i3 + 2] = 1;
                }

                sizes[i] = Math.random() * 1.2 + 0.3;
            }

            starsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            starsGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            starsGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

            const starsMaterial = new THREE.PointsMaterial({
                size: STAR_CONFIG.size,
                vertexColors: true,
                transparent: true,
                opacity: STAR_CONFIG.opacity,
                sizeAttenuation: true,
                blending: THREE.AdditiveBlending
            });

            const starField = new THREE.Points(starsGeometry, starsMaterial);
            scene.add(starField);
            starFieldRef.current = starField;

            // ==========================================
            // LOAD 3D HEART MODEL FROM .OBJ FILE
            // ==========================================

            // Create heart material
            const heartMaterial = new THREE.MeshPhongMaterial({
                color: COLORS.heart,
                shininess: 150,
                emissive: COLORS.heart,
                emissiveIntensity: 0.4,
                specular: 0xffffff
            });

            let heartObject;

            try {
                console.log('🎯 Attempting to load 3D heart model from /source/heart.obj');

                // Load .obj file from public/source/heart.obj
                heartObject = await loadObjModel(
                    THREE,
                    '/source/heart.obj',  // Path relative to public/
                    heartMaterial
                );

                console.log('✅ Heart model loaded successfully!', heartObject);
                console.log('Heart model bounds:', {
                    position: heartObject.position,
                    scale: heartObject.scale,
                    children: heartObject.children.length
                });
            } catch (error) {
                console.error('❌ CRITICAL: Failed to load heart.obj file!');
                console.error('Error details:', error);
                console.error('Check if /source/heart.obj exists in the public folder');
                throw error; // Stop execution to prevent fallback
            }

            // Initial rotation (flip heart upside down)
            heartObject.rotation.x = Math.PI;
            heartObject.rotation.z = Math.PI;

            console.log('🎨 Heart rotation applied:', {
                x: heartObject.rotation.x,
                z: heartObject.rotation.z
            });

            scene.add(heartObject);
            heartMeshRef.current = heartObject;
            console.log('📍 Heart added to scene and ref updated');

            // Calculate responsive heart scale
            calculateHeartScale(camera, heartObject, THREE);

            // Add lights
            const pointLight = new THREE.PointLight(0xffffff, 1.5);
            pointLight.position.set(15, 15, 15);
            scene.add(pointLight);
            lightsRef.current.push(pointLight);

            const pointLight2 = new THREE.PointLight(COLORS.heart, 0.8);
            pointLight2.position.set(-10, 10, 10);
            scene.add(pointLight2);
            lightsRef.current.push(pointLight2);

            const ambientLight = new THREE.AmbientLight(0x444444, 0.6);
            scene.add(ambientLight);
            lightsRef.current.push(ambientLight);

            // Handle window resize
            const handleResize = () => {
                if (!isMounted) return;
                renderer.setSize(window.innerWidth, window.innerHeight);
                camera.aspect = window.innerWidth / window.innerHeight;
                camera.updateProjectionMatrix();
                renderer.setPixelRatio(window.devicePixelRatio || 1);
                calculateHeartScale(camera, heartMeshRef.current, THREE);
            };
            window.addEventListener('resize', handleResize);

            // Animation loop
            const animate = () => {
                if (!isMounted) return;
                animationFrameRef.current = requestAnimationFrame(animate);
                timeRef.current += 0.001;

                if (starFieldRef.current) {
                    starFieldRef.current.rotation.y += 0.0002;
                    starFieldRef.current.rotation.x += 0.0001;
                }

                if (heartMeshRef.current) {
                    heartMeshRef.current.rotation.y = userRotationYRef.current;

                    if (autoRotateRef.current) {
                        userRotationYRef.current += 0.008;
                    }

                    heartMeshRef.current.position.set(0, 0, 0);

                    const baseScale = heartMeshRef.current.userData.baseScale || 1;
                    const pulse = 1 + Math.sin(timeRef.current * 3) * 0.03;
                    heartMeshRef.current.scale.setScalar(baseScale * pulse);
                }

                renderer.render(scene, camera);
            };
            animate();

            return () => {
                window.removeEventListener('resize', handleResize);
            };
        };

        const cleanup = initThree();

        return () => {
            isMounted = false;

            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }

            if (cleanup && typeof cleanup.then === 'function') {
                cleanup.then(fn => fn && fn());
            }

            if (sceneRef.current) {
                if (heartMeshRef.current) {
                    sceneRef.current.remove(heartMeshRef.current);

                    // Dispose geometry and materials
                    heartMeshRef.current.traverse((child) => {
                        if (child.isMesh) {
                            if (child.geometry) child.geometry.dispose();
                            if (child.material) {
                                if (Array.isArray(child.material)) {
                                    child.material.forEach(mat => mat.dispose());
                                } else {
                                    child.material.dispose();
                                }
                            }
                        }
                    });
                }

                if (starFieldRef.current) {
                    sceneRef.current.remove(starFieldRef.current);
                    if (starFieldRef.current.geometry) starFieldRef.current.geometry.dispose();
                    if (starFieldRef.current.material) starFieldRef.current.material.dispose();
                }

                lightsRef.current.forEach(light => {
                    sceneRef.current.remove(light);
                });
            }

            if (rendererRef.current) {
                rendererRef.current.dispose();
            }
        };
    }, [userRotationYRef, autoRotateRef]);

    return (
        <canvas
            ref={canvasRef}
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={onMouseUp}
            onMouseLeave={onMouseLeave}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            onClick={onClick}
            style={{
                display: 'block',
                position: 'fixed',
                top: 0,
                left: 0,
                zIndex: 1
            }}
        />
    );
});

StarryBackground.displayName = 'StarryBackground';

export default StarryBackground;