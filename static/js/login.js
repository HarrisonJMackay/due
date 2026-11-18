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

form.addEventListener('submit', async e => {
    e.preventDefault();

    const formData = new FormData(form);
    const email = formData.get("email");
    const password = formData.get("password");

     
    if (emailTest.test(email) && passwordTest.test(password)){
        try{
            await login(formData)
            window.location.href = '/dashboard'
        }catch(error){
             console.log(error)
        }
    }

    console.log(`email: ${email} \npassword: ${password}`);


}) 

async function login(formData){
    const response = await fetch("/auth/login", {
        method: "POST",
        body: formData
        });

    const result = await response.json();
    
    if (!response.ok){
        throw new Error("Login Failed")
    }

    return result
}
