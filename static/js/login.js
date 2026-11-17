const form = document.querySelector('form[class="form"]');

form.addEventListener('submit', e => {
    e.preventDefault();

    const formData = new FormData(form);
    const email = formData.get("email");
    const password = formData.get("password");

    console.log(`email: ${email} \n password: ${password}`);

    //TODO this will be replaced with some auth logic before the redirect
    window.location.href = "/dashboard";
}) 
