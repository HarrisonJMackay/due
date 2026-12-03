const form = document.querySelector('form[class="form"]');
const emailInput = document.getElementById('email')
const passwordInput = document.getElementById('password')

// "start for free" links here with ?mode=register, so the same page handles sign up
const registering = new URLSearchParams(window.location.search).get('mode') === 'register'

if (registering){
    document.getElementById('submit-btn').textContent = 'Register'
    document.querySelector('h1').textContent = 'Create your account'
    document.title = 'Register - Due'
    document.querySelectorAll('.register-only').forEach(field => field.hidden = false)
    document.getElementById('name').required = true
    const toggle = document.getElementById('toggle')
    toggle.textContent = "Sign in"
    toggle.href = "/login"
} else {
  const toggle = document.getElementById('toggle')
  toggle.textContent = "Sign up"
  toggle.href = "/login?mode=register"
}

const emailTest =/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/ 
const passwordTest = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/

//Provide feedback to the user about the validity of the info they entered
emailInput.addEventListener('input', event =>{
    if ( emailTest.test(emailInput.value) ){
        emailInput.style.borderColor = "green";
    }else{
        emailInput.style.borderColor = "red";
    }
})

passwordInput.addEventListener('input', event =>{
    if ( passwordTest.test(passwordInput.value) ){
        passwordInput.style.borderColor = "green";
    }else{
        passwordInput.style.borderColor = "red";
    }
})

const errorMessage = document.getElementById('login-error')

function showError(message){
    errorMessage.textContent = message;
    errorMessage.hidden = false;
}

function clearError(){
    errorMessage.textContent = '';
    errorMessage.hidden = true;
}

// Hide the error once the user starts correcting their details
emailInput.addEventListener('input', clearError)
passwordInput.addEventListener('input', clearError)

form.addEventListener('submit', async e => {
    e.preventDefault();
    clearError();

    const formData = new FormData(form);
    const email = formData.get("email");
    const password = formData.get("password");

    if (registering){
        if (!emailTest.test(email)){
            showError('Enter a valid email address');
            return;
        }
        if (!passwordTest.test(password)){
            showError('Password needs 8+ characters with an uppercase letter, a lowercase letter, a number and a symbol');
            return;
        }
        if (!formData.get('name').trim()){
            showError('Enter your business name');
            return;
        }
    }else if (!emailTest.test(email) || !passwordTest.test(password)){
        showError('Invalid email or password');
        return;
    }

    try{
        await submit(registering ? '/auth/register' : '/auth/login', formData)
        window.location.href = '/dashboard'
    }catch(error){
        showError(error.message)
    }
})

async function submit(url, formData){
    let response;
    try{
        response = await fetch(url, {
            method: "POST",
            body: formData
        });
    }catch{
        throw new Error("Could not reach the server. Try again.")
    }

    const result = await response.json().catch(() => ({}));

    if (!response.ok){
        throw new Error(result.error || (registering ? "Registration failed. Try again." : "Login failed. Try again."))
    }

    return result
}


