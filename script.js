const statusEl = document.getElementById("status");
const upload = document.getElementById("upload");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const inventory = document.getElementById("inventory");
const slider = document.getElementById("slider");
const confValue = document.getElementById("confValue");
const downloadBtn = document.getElementById("downloadBtn");

let model;
let imageObj;
let predictions = [];

// Load Model
async function loadModel(){
    model = await cocoSsd.load();
    statusEl.innerHTML="✅ Model Loaded! Upload an image.";
}
loadModel();

// Upload Image
upload.addEventListener("change", function(e){
    const file = e.target.files[0];
    if(!file) return;

    const reader = new FileReader();
    reader.onload = function(event){
        imageObj = new Image();
        imageObj.src = event.target.result;

        imageObj.onload = function(){
            canvas.width = imageObj.width;
            canvas.height = imageObj.height;
            detectObjects();
        }
    }
    reader.readAsDataURL(file);
});

// Detect Objects
async function detectObjects(){
    statusEl.innerHTML="🔍 Detecting objects...";
    predictions = await model.detect(imageObj);
    statusEl.innerHTML=`🎯 Found ${predictions.length} objects`;
    draw();
}

// Draw Function
function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(imageObj,0,0);

    const threshold = slider.value/100;
    confValue.innerText = slider.value;

    inventory.innerHTML="";
    const count = {};

    predictions.forEach(pred=>{
        if(pred.score >= threshold){

            const [x,y,width,height] = pred.bbox;

            // Draw box
            ctx.strokeStyle="#00ffcc";
            ctx.lineWidth=3;
            ctx.strokeRect(x,y,width,height);

            ctx.fillStyle="#00ffcc";
            ctx.font="16px Arial";
            ctx.fillText(
                `${pred.class} ${(pred.score*100).toFixed(1)}%`,
                x,
                y>20 ? y-5 : y+15
            );

            // Count inventory
            count[pred.class]=(count[pred.class]||0)+1;
        }
    });

    // Update inventory
    for(let item in count){
        const div=document.createElement("div");
        div.className="item-card";
        div.innerText=`${item} x${count[item]}`;
        inventory.appendChild(div);
    }

    if(Object.keys(count).length===0){
        inventory.innerHTML="<div>No objects above threshold</div>";
    }
}

// Slider Change
slider.addEventListener("input", draw);

// Download Image
downloadBtn.addEventListener("click", ()=>{
    const link=document.createElement("a");
    link.download="AI_Object_Inspector.png";
    link.href=canvas.toDataURL();
    link.click();
});