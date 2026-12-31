/* VOLVER A LA SALA (banco y jugadores) */
const CLAVE="maximpoly_sala";
function leerSala(){
 try{return JSON.parse(localStorage.getItem(CLAVE));}catch(e){return null;}
}
const botonVolver=document.createElement("button");
botonVolver.className="success";
$("home").insertBefore(botonVolver,$("connection"));
function mostrarVolver(){
 const s=leerSala();
 botonVolver.classList.toggle("hidden",!s);
 if(s)botonVolver.textContent="VOLVER A MI SALA "+s.code;
}

// Guarda el código cada vez que se entra a una sala
const abrirOriginal=openGame;
openGame=function(){
 try{localStorage.setItem(CLAVE,JSON.stringify({code:currentRoom}));}catch(e){}
 abrirOriginal();
 mostrarVolver();
};

// Entra como banco o jugador según quién creó o se unió
async function reingresar(code){
 if(!uid){alert("Espera la conexión con Firebase.");return true;}
 try{
  const room=(await db.ref("rooms/"+code).once("value")).val();
  if(!room)return false;
  if(room.bankUid===uid){myRole="bank";myName="Banco";}
  else if(room.players&&room.players[uid]){myRole="player";myName=room.players[uid].name;}
  else return false;
  currentRoom=code;openGame();return true;
 }catch(e){alert("No se pudo volver: "+e.message);return true;}
}

botonVolver.onclick=async()=>{
 const s=leerSala();
 if(s&&!await reingresar(s.code))alert("La sala no existe o este navegador ya no está registrado en ella.");
};

// "Unirme" con el código también sirve para regresar, incluso al banco
const unirseOriginal=joinRoom;
joinRoom=async function(){
 const code=$("codeInput").value.trim().toUpperCase();
 if(uid&&/^[A-Z0-9]{6}$/.test(code)&&await reingresar(code))return;
 return unirseOriginal();
};
mostrarVolver();
