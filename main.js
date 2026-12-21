let data = [];

function loadDropdown() {
	let html = '';
	
	for (let i of chaoNames) {
		html+='<option value="'+i+'"></option>';
	};
	document.getElementById('chao-list').innerHTML = html;
}

function drawImages() {
	shownTooltip = -1;

	window.location.hash =
		document.getElementById('chao-search').value+'-'+
		document.getElementById('enchant-type').value+'-'+
		document.getElementById('enchant-tier').value+'-'+
		document.getElementById('chao-level').value+'-'+
		document.getElementById('fused').value;

	let chao = data.filter((i) => {		
			let nameMatches = (i.name.toLowerCase().includes(document.getElementById('chao-search').value.toLowerCase()));
			let enchantMatches = (i.enchant == document.getElementById('enchant-type').value);
			let tierMatches = (i.tier == document.getElementById('enchant-tier').value);
			let levelMatches = (i.level == document.getElementById('chao-level').value);
			let fusedMatches = (i.fused.toString() == document.getElementById('fused').value);

			if (document.getElementById('chao-search').value == '') {nameMatches=true};
			if (!document.getElementById('enchant-type').value) {enchantMatches=true};
			if (!document.getElementById('enchant-tier').value) {tierMatches=true};
			if (!document.getElementById('chao-level').value) {levelMatches=true};
			if (!(document.getElementById('fused').value === 'false' || document.getElementById('fused').value === 'true')) {fusedMatches=true};
			
			if (nameMatches && enchantMatches && tierMatches && levelMatches && fusedMatches) {return true} else {return false};
		}
	);

	let html = '';

	for (let i in chao) {
		html+=`
		<div class="image-wrapper">
			<div class="tooltipAnchor">
				<div id="${chao[i].number}" class="tooltip" style="display:none;">
					Level ${chao[i].level}
					<br>
					<button onclick="copyImage(${chao[i].number})">Copy</button>
				</div>
			</div>
			<div class="enchant-image" onclick="showTooltip(${chao[i].number})" style="width:${chao[i].size}px;height:${chao[i].size}px;background-position:${chao[i].offsetX}px ${chao[i].offsetY}px;zoom:${chao[i].zoom};background-image:url('${chao[i].src}');">
		</div>
	</div>`.replaceAll(/[\n\t]/g,'');
	}
	
	document.getElementById('result-quantity').innerText='Showing '+chao.length+' out of '+data.length+' enchants.'
	document.getElementById('content').innerHTML=html
}

let shownTooltip = -1
function showTooltip(chaoNumber) {	
	if (shownTooltip !== -1) document.getElementById(shownTooltip).style.display = 'none'
	
	if (shownTooltip == chaoNumber) {
		document.getElementById(chaoNumber).style.display = 'none'
		shownTooltip = -1
	} else {
		document.getElementById(chaoNumber).style.display = 'block'
			
		shownTooltip = chaoNumber
	}
}

async function copyImage(dataIndex) {
	let src = data[dataIndex].src
	let x = Math.abs(data[dataIndex].offsetX)
	let y = Math.abs(data[dataIndex].offsetY)
	let width = data[dataIndex].size
	let height = data[dataIndex].size
	
	document.getElementById(shownTooltip).style.display = 'none'

	const image = await getImage(src);
	
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	
	const ctx = canvas.getContext("2d");
	
	ctx.drawImage(
	image,
	x, y, width, height,
	0, 0, width, height
	);
	
	const blob = await new Promise(resolve =>
		canvas.toBlob(resolve, "image/png")
	);
	
	if (!blob) {
		throw new Error("Failed to create sprite image");
	}
	
	await navigator.clipboard.write([
		new ClipboardItem({
			"image/png": blob
		})
	]);
}
const imageCache = new Map();

function getImage(src) {
	if (imageCache.has(src)) {
		return imageCache.get(src);
	}
	
	const promise = new Promise((resolve, reject) => {
		const image = new Image();
	
		image.onload = () => resolve(image);
		image.onerror = () => {
		imageCache.delete(src);
		reject(new Error(`Failed to load image: ${src}`));
		};
	
		image.src = src;
	});
	
	imageCache.set(src, promise);
	
	return promise;
}

function resetSearchFilters() {
	document.getElementById('chao-search').value = ''
	document.getElementById('enchant-type').value = ''
	document.getElementById('enchant-tier').value = ''
	document.getElementById('chao-level').value =''
	document.getElementById('fused').value = ''
	
	drawImages()
}

let chaoNames = []

function importData(importedData) {
	data=importedData;


	for (let i of data) {
		if (!chaoNames.includes(i.name)) {chaoNames.push(i.name)}
	}
	
	for (let i in data) {
		data[i].zoom = 236/data[i].size
		data[i].number = i
		
		data[i].src = '/enchant-archive/img/spritesheet '+data[i].size+'px.webp'
		
		if (data[i].offsetX == undefined) {data[i].offsetX = -(data[i].posX*data[i].size)};
		if (data[i].offsetY == undefined) {data[i].offsetY = -(data[i].posY*data[i].size)};
	}

	loadDropdown()
	drawImages()
}

function countAmounts() {
	let chaoAmounts = {};
	let amount;
	let html = ''
	
	chaoNames.forEach((i) => {
		amount = null
		amount=data.filter((j) => (j.name == i)?true:false).length;
		chaoAmounts[amount]?'':chaoAmounts[amount]=[]
		chaoAmounts[amount].push(i)
	});
	
	for (let i in chaoAmounts) {
		
		html+=`${i}: ${chaoAmounts[i].toString().replaceAll('\'','').replaceAll(',',', ')}<br>`
	}
	html+=`<button onclick="document.getElementById('countResults').innerHTML = '';document.getElementById('countResults').style.display = 'none';">Hide</button>`

	document.getElementById('countResults').innerHTML = html;
	document.getElementById('countResults').style.display = 'block';
}

document.getElementById('chao-search').addEventListener('input',function() {drawImages();});
document.getElementById('enchant-tier').addEventListener('input',function() {drawImages();});
document.getElementById('chao-level').addEventListener('input',function() {drawImages();});
document.getElementById('enchant-type').addEventListener('input',function() {drawImages();});
document.getElementById('fused').addEventListener('input',function() {drawImages();});

document.getElementById('reset-filter-button').addEventListener('click',function() {resetSearchFilters();});


let hashData = window.location.hash.substring(1).split('-')
if (hashData) {
	document.getElementById('chao-search').value = decodeURI(hashData[0])
	document.getElementById('enchant-type').value = hashData[1]
	document.getElementById('enchant-tier').value = hashData[2]
	document.getElementById('chao-level').value = hashData[3]
	document.getElementById('fused').value = hashData[4]
}

fetch('data.json')
	.then(res => res.json())
	.then(dataToImport => importData(dataToImport))
