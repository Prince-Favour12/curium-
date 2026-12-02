const form=document.querySelector('#waitlist-form');
const nameInput=document.querySelector('#name'), emailInput=document.querySelector('#email'), institution=document.querySelector('#institution');
const message=document.querySelector('#form-message'), submit=document.querySelector('#submit');
let duplicate=false;
function error(input,text){ input.setAttribute('aria-invalid',String(Boolean(text))); document.querySelector('#'+input.id+'-error').textContent=text; }
[nameInput,emailInput].forEach(input=>input.addEventListener('input',()=>{error(input,''); if(duplicate){duplicate=false;message.textContent='';submit.textContent='Join the waitlist';}}));
form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(duplicate){emailInput.value='';emailInput.focus();duplicate=false;message.textContent='';submit.textContent='Join the waitlist';return;}
  const name=nameInput.value.trim(),email=emailInput.value.trim();
  const nameError=name?'':'Enter your name.';
  const emailError=!email?'Enter your email address.':(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)?'Enter a valid email, such as ada@example.com.':'');
  error(nameInput,nameError);error(emailInput,emailError);message.textContent='';
  if(nameError||emailError){(nameError?nameInput:emailInput).focus();return;}
  submit.disabled=true; submit.textContent='Registering your interest...';
  try{
    const response=await fetch('/api/waitlist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,email,institution:institution.value.trim()})});
    if(response.status===409){duplicate=true;message.className='form-message';message.textContent='This email is already registered. You don’t need to join again.';submit.textContent='Use another email';return;}
    if(!response.ok)throw new Error('Unable to register');
    document.querySelector('#registered-email').textContent=email;
    document.querySelector('#signup-screen').hidden=true;
    document.querySelector('#success-screen').hidden=false;
    window.scrollTo({top:0,behavior:'smooth'});
  }catch(e){message.className='form-message is-error';message.textContent='Connection lost. Your details are still here. Please try again.';submit.textContent='Try again';}
  finally{submit.disabled=false;}
});
document.querySelector('.share').addEventListener('click',async()=>{const feedback=document.querySelector('.share-feedback');try{if(navigator.share){await navigator.share({title:'Curium',url:new URL('./',location.href).href});}else{await navigator.clipboard.writeText(new URL('./',location.href).href);feedback.textContent='Link copied to clipboard.';}}catch(e){if(e.name!=='AbortError')feedback.textContent='Could not share the link. Copy it from your browser instead.';}});
if('serviceWorker' in navigator&&window.isSecureContext)window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(e=>console.error('Service worker registration failed:',e)));
