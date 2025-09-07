let btn = document.getElementById("scroll_btn");
window.onscroll = function(){
  if(scrollY >= 200){
    btn.style.display = 'block';
  }
  else{
    btn.style.display = 'none';
  }
}

btn.onclick = function(){
  scroll({
    left: 0,
    top: 0,
    behavior:"smooth"
  })
}