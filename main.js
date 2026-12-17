import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';


const scene = new THREE.Scene();
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

const rayLineMaterial = new THREE.LineBasicMaterial({ color: 0x00ff00 });
const rayLineGeometry = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(), new THREE.Vector3()
]);
const rayLine = new THREE.Line(rayLineGeometry, rayLineMaterial);
scene.add(rayLine);

const canvas = document.getElementById("experience-canvas");
const sizes = {
  width: window.innerWidth,
  height: window.innerHeight
}

let character = {
  instance: null,
  moveDistance: 3,
  jumpHeight: 1,
  isMoving: false,
  moveDuration: 0.2,
};

let targetRotation = Math.PI / 2;

const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
  antialias: true
});

renderer.setSize( sizes.width, sizes.height );
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.5;

const modalContent = {
"Sign":{
  title: "Sign1",
  content: "this is sign1",
  link: "",
},
"Sign001":{
  title: "Sign1",
  content: "this is sign1",
  link: "",
},
"Sign002":{
  title: "Sign1",
  content: "this is sign1",
  link: "",
},
"Sign003":{
  title: "Sign1",
  content: "this is sign1",
  link: "",
},
}

const modalTitle = document.querySelector(".modal-title");
const modalProjectDescription = document.querySelector(
  ".modal-project-description"
);
const modalExitButton = document.querySelector(".modal-exit-button");
const modalVisitProjectButton = document.querySelector(
  ".modal-project-visit-button"
);


function showModal(id) {
  const content = modalContent[id];
  if (content) {
    modalTitle.textContent = content.title;
    modalProjectDescription.textContent = content.content;

    if (content.link) {
      modalVisitProjectButton.href = content.link;
      modalVisitProjectButton.classList.remove("hidden");
    } else {
      modalVisitProjectButton.classList.add("hidden");
    }
    modal.classList.remove("hidden");
    modalbgOverlay.classList.remove("hidden");
    isModalOpen = true;
  }
}

function hideModal() {
  isModalOpen = false;
  modal.classList.add("hidden");
  modalbgOverlay.classList.add("hidden");
  if (!isMuted) {
    playSound("projectsSFX");
  }
}

let intersectObject = "";
const intersectObjects = [];
const intersectObjectsNames = [
"Sign",
"Sign001",
"Sign002",
"Sign003",
];



const loader = new GLTFLoader();

loader.load(
  './Level.glb',
  function (glb) { 
  glb.scene.traverse((child)=> {
    if (intersectObjectsNames.includes(child.name)) {
      intersectObjects.push(child);
    }

    if(child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
    
      if (child.name === "Man") {
        character.instance = child;
      }
      console.log(child);
    });
   
  scene.add( glb.scene );
},
undefined, 
function ( error ) {
  console.error( error );
}
);

const sun = new THREE.DirectionalLight( 0xffffff );
sun.castShadow = true;
sun.position.set(75, 80, 0);
sun.target.position.set(90, 0, 0);
sun.shadow.camera.left = -100;
sun.shadow.camera.right = 100;
sun.shadow.camera.top = 100;
sun.shadow.camera.bottom = -100;
sun.shadow.normalBias = 0.2;
scene.add(sun);
const shadowHelper = new THREE.CameraHelper(sun.shadow.camera );
//scene.add( shadowHelper );
const helper = new THREE.DirectionalLightHelper( sun, 5 );
scene.add( helper );

const light = new THREE.AmbientLight( 0x404040, 3);
scene.add( light );

const aspect = sizes.width / sizes.height;
const camera = new THREE.OrthographicCamera( 
  -aspect  * 50,
  aspect  * 50,
  50,
  -50,
  1, 
  1000 );

camera.position.x = 133;
camera.position.y = 117;
camera.position.z = 176;
//camera.lookAt(133, 250, 68);

const controls = new OrbitControls( camera, canvas );
controls.update();

function handleResize(){
  sizes.width = window.innerWidth
  sizes.height = window.innerHeight
  const aspect = sizes.width / sizes.height;
  camera.left = -aspect  * 50;
  camera.right = aspect  * 50,
  camera.top =  50,
  camera.bottom = -50,
  camera.updateProjectionMatrix();


  renderer.setSize( sizes.width, sizes.height );
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}


function onClick(){
  console.log(intersectObject);
}

function onPointerMove(event) {
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);  
}

function moveCharacter(targetPosition, targetRotation){

  character.isMoving = true;

  const t1 = gsap.timeline({
    onComplete: () => {
     character.isMoving = false;
    }
  });

  t1.to(character.instance.position, {
    x: targetPosition.x,
    z: targetPosition.z,
    duration: character.moveDuration,
  });

  t1.to(
    character.instance.rotation, 
    {
      y: targetRotation,
      duration: character.moveDuration,
    },
    0
  );

  t1.to(
    character.instance.position, 
    {
    y: character.instance.position.y + character.jumpHeight,
    duration: character.moveDuration / 2,
    yoyo: true,
    repeat: 1,
    },
    0
  );
}

function onKeyDown(event) {
  if (character.isMoving) return;

  const targetPosition = new THREE.Vector3().copy(character.instance.position);
  let targetRotation = 0;

  switch (event.key.toLowerCase()){
    case "w":
    case "arrowup":
      targetPosition.z += character.moveDistance;
      targetRotation = 0;
      break;
    case "s":
    case "arrowdown":
      targetPosition.z -= character.moveDistance;
      targetRotation = Math.PI;
      break;
    case "a":
    case "arrowleft":
      targetPosition.x += character.moveDistance;
      targetRotation = Math.PI / 2;
      break;
    case "d":
    case "arrowright":
      targetPosition.x -= character.moveDistance;
      targetRotation = -Math.PI / 2;
      break;
      default:
        return; 
  }
  moveCharacter(targetPosition, targetRotation);
}

modalExitButton.addEventListener("click", hideModal);
window.addEventListener("resize", handleResize);
window.addEventListener("click", onClick);
window.addEventListener("pointermove", onPointerMove);
window.addEventListener("keydown", onKeyDown);


function animate() {
  raycaster.setFromCamera (pointer, camera);

  const intersects = raycaster.intersectObjects(intersectObjects);

  if(intersects.length > 0 ){
    document.body.style.cursor = "pointer";
  }else{
    document.body.style.cursor = "default";
    intersectObject = "";
  }

  for (let i = 0; i < intersects.length; i++){
    //intersects[i].object.material.color.set(0xff0000);
    //console.log(intersects[0].object.parent.name);
    intersectObject = intersects[0].object.parent.name;
  }

  //console.log(camera.position)
  renderer.render( scene, camera );
}
renderer.setAnimationLoop( animate );
