import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera( 75, window.innerWidth / window.innerHeight, 0.1, 1000 );
camera.position.set(4, 1.5, 1)

const light = new THREE.PointLight(0xffffff, 30)
light.position.set(1, 1, -3.0)
scene.add(light)

const ambientLight = new THREE.AmbientLight()
scene.add(ambientLight)

const renderer = new THREE.WebGLRenderer();
renderer.setSize( window.innerWidth, window.innerHeight );
renderer.setAnimationLoop( animate );
document.body.appendChild( renderer.domElement );

const axesHelper = new THREE.AxesHelper(3)
scene.add(axesHelper)

// After checking with AxesHelper, we know wood model is 2m * 2m * 2m
// scale it to expected result (2m*1.5=3m, 2m*0.1=0.2m, 2m*0.25=0.5m)
const loader = new FBXLoader();
const wood1 = await loader.loadAsync('../../model/wood/wood.fbx');
wood1.scale.set(1.5, 0.1, 0.25);
wood1.position.set(1.5, 0.1, 0.25);
scene.add(wood1);

const wood2 = await loader.loadAsync('../../model/wood/wood.fbx');
wood2.scale.set(1, 0.1, 0.25);
wood2.position.set(1.46, 0.1, 0.75);
scene.add(wood2);

const wood3 = await loader.loadAsync('../../model/wood/wood.fbx');
wood3.scale.set(1, 0.1, 0.2);
wood3.position.set(1.44, 0.3, 0.5);
scene.add(wood3);

const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true
controls.target.set(0, 0, 0)

function animate() {
    requestAnimationFrame(animate);
	renderer.render( scene, camera );
}