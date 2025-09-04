document.getElementById("loginForm").addEventListener("submit", function(e) {
    e.preventDefault(); // impede o envio automático do formulário
  
    const email = document.getElementById("email").value.trim();
    const senha = document.getElementById("senha").value.trim();
  
    if (email && senha) {
      // se os dois campos estiverem preenchidos, redireciona
      window.location.href = "index.html";
    } else {
      // se faltar algo, mostra alerta
      alert("Por favor, preencha todos os campos!");
    }
  });
  