const form=document.querySelector('#form');const result=document.querySelector('#result');const date=form.elements.date;
const nextOpen=()=>{const d=new Date();do{d.setDate(d.getDate()+1)}while([0,1].includes(d.getDay()));return d.toISOString().slice(0,10)};
date.min=new Date().toISOString().slice(0,10);date.value=nextOpen();
form.addEventListener('submit',async event=>{
 event.preventDefault();result.textContent='Sending…';
 const data=Object.fromEntries(new FormData(form));data.guests=Number(data.guests);
 try{
  const response=await fetch('/api/reservations',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)});
  const body=await response.json();result.textContent=JSON.stringify(body,null,2);
 }catch{
  result.textContent=JSON.stringify({mode:'GitHub Pages demo',message:'The Node API is not running here. Clone the repo and run npm start for real validation and webhook forwarding.',received:data,events:['reservation.received','reservation.confirmation_requested','reservation.reminder_scheduled','crm.contact_upsert_requested']},null,2);
 }
});
