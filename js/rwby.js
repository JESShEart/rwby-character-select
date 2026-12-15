document.getElementById("intro").volume = 0.5;

$(['img/rwby.png','img/weiss.png','img/blake.png','img/yang.png'])
.each(function(){
	$('<img/>')[0].src = this;
});

var imageIDs = "#ruby, #weiss, #blake, #yang";
$(imageIDs)
.mouseenter(function(){
	this.src = "img/"+this.id+".png";
})
.mouseleave(function(){
	if(this.className!="selected")
		this.src = "img/"+this.id+"-black.png";
})
.click(function(){
	document.body.className = this.id;
	$(imageIDs).each(function(){
		this.className = "";
		this.src = "img/"+this.id+"-black.png";
		document.getElementById(this.id+"-voice").pause();
		document.getElementById(this.id+"-voice").currentTime = 0;
	});
	this.className = "selected";
	this.src = "img/"+this.id+".png";

	document.getElementById(this.id+"-voice").play();

	$('#name')
		.hide()
		.text(this.id.charAt(0).toUpperCase()+this.id.slice(1))
		.show("slow");
});

$('body').sakura();
