const form = document.querySelector('form[class="form"]');
const emailInput = document.getElementById('email')
const passwordInput = document.getElementById('password')

const emailTest = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/ 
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

    if (!emailTest.test(email) || !passwordTest.test(password)){
        showError('Invalid email or password');
        return;
    }

    try{
        await login(formData)
        window.location.href = '/dashboard'
    }catch(error){
        showError(error.message)
    }
})

async function login(formData){
    let response;
    try{
        response = await fetch("/auth/login", {
            method: "POST",
            body: formData
        });
    }catch{
        throw new Error("Could not reach the server. Try again.")
    }

    const result = await response.json().catch(() => ({}));

    if (!response.ok){
        throw new Error(result.error || "Login failed. Try again.")
    }

    return result
}
