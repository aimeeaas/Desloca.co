import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./LandingPage.css";
import logoDark from "../../assets/logo-dark.svg";
import logoLight from "../../assets/logo-light.svg";
import Button from "../../components/UI/Button";
import imgHero from "../../assets/hero-image.jpg";
import imgDisplay from "../../assets/laptop-image.jpg";

const LandingPage = () => {
  // --- ESTADOS PARA SIMULAR O FORMULÁRIO DE CONTATO ---
  const [formData, setFormData] = useState({
    nome: "",
    empresa: "",
    email: "",
    assunto: "",
    mensagem: "",
  });

  // Pode ser: "ocioso", "enviando", "sucesso"
  const [statusEnvio, setStatusEnvio] = useState("ocioso");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleEnviarContato = (e) => {
    e.preventDefault(); // Evita que a página recarregue

    // Validação simples
    if (!formData.nome || !formData.email || !formData.mensagem) {
      alert("Por favor, preencha pelo menos nome, e-mail e mensagem.");
      return;
    }

    setStatusEnvio("enviando");

    // Simula um tempo de rede de 1.5 segundos
    setTimeout(() => {
      setStatusEnvio("sucesso");
      setFormData({
        nome: "",
        empresa: "",
        email: "",
        assunto: "",
        mensagem: "",
      }); // Limpa o formulário

      // Volta o botão ao normal depois de 3 segundos
      setTimeout(() => {
        setStatusEnvio("ocioso");
      }, 3000);
    }, 1500);
  };

  return (
    <div className="lp-background">
      <div className="lp-container">
        {/* --- NAVBAR CARD --- */}
        <nav className="lp-card navbar-card">
          <Link to="/">
            <img src={logoDark} alt="Desloca.co" className="lp-logo-img" />
          </Link>
          <div className="lp-nav-menu">
            <ul className="lp-nav-links">
              <li>
                <a href="#solucoes">Soluções</a>
              </li>
              <li>
                <a href="#vantagens">Vantagens</a>
              </li>
              <li>
                <a href="#contato">Contato</a>
              </li>
            </ul>
            <div className="lp-nav-actions">
              <Button variant="outline" to="/login">
                Entrar
              </Button>
              <Button variant="primary" to="/inicio">
                Comece Agora
              </Button>
            </div>
          </div>
        </nav>

        {/* --- HERO CARD --- */}
        <section className="lp-card hero-card">
          <div className="hero-content">
            <h1>
              Gestão inteligente
              <br />
              de viagens
              <br />
              corporativas
            </h1>
            <p>
              Simplifique o planejamento, controle custos e ofereça a melhor
              experiência para seus colaboradores em cada viagem de negócios.
            </p>
            <Button variant="primary">Saiba mais</Button>
          </div>
          <div className="hero-image-container">
            <img src={imgHero} alt="Pessoa e negócios caminhando com mala" />
          </div>
        </section>

        {/* --- FEATURES CARD --- */}
        <section className="lp-card features-card">
          <div className="feature-item">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="36px"
              viewBox="0 -960 960 960"
              width="36px"
              fill="currentColor"
            >
              <path d="m480-336 128-184H494l80-280H360v320h120v144ZM400-80v-320H280v-480h400l-80 280h160L400-80Zm80-400H360h120Z" />
            </svg>
            <span>Reservas ágeis</span>
          </div>
          <div className="feature-item">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="36px"
              viewBox="0 -960 960 960"
              width="36px"
              fill="currentColor"
            >
              <path d="M640-160v-280h160v280H640Zm-240 0v-640h160v640H400Zm-240 0v-440h160v440H160Z" />
            </svg>
            <span>Controle de custos</span>
          </div>
          <div className="feature-item">
            <span
              className="material-symbols-outlined"
              style={{ fontSize: "36px" }}
            >
              schedule
            </span>
            <span>Suporte 24h</span>
          </div>
          <div className="feature-item">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="36px"
              viewBox="0 -960 960 960"
              width="36px"
              fill="currentColor"
            >
              <path d="M480-80q-139-35-229.5-159.5T160-516v-244l320-120 320 120v244q0 152-90.5 276.5T480-80Zm0-84q104-33 172-132t68-220v-189l-240-90-240 90v189q0 121 68 220t172 132Zm0-316Z" />
            </svg>
            <span>Políticas integradas</span>
          </div>
        </section>

        {/* --- SOLUÇÕES CARD --- */}
        <section id="solucoes" className="lp-card geral-card">
          <div className="geral-header">
            <span className="tag">Soluções</span>
            <h2>Tudo que você precisa para gerenciar viagens</h2>
            <p>
              Nossa plataforma oferece ferramentas completas para simplificar
              cada etapa da viagem corporativa.
            </p>
          </div>
          <div className="solucoes-content">
            <div className="solucoes-sidebar">
              <div className="solucoes-tab">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="28px"
                  viewBox="0 -960 960 960"
                  width="28px"
                  fill="currentColor"
                >
                  <path d="M640-160v-280h160v280H640Zm-240 0v-640h160v640H400Zm-240 0v-440h160v440H160Z" />
                </svg>
                <p>Visualize dados em tempo real.</p>
              </div>
              <div className="solucoes-tab">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="28px"
                  viewBox="0 -960 960 960"
                  width="28px"
                  fill="currentColor"
                >
                  <path d="M640-160v-280h160v280H640Zm-240 0v-640h160v640H400Zm-240 0v-440h160v440H160Z" />
                </svg>
                <p>Acompanhe despesas com praticidade.</p>
              </div>
              <div className="solucoes-tab">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="28px"
                  viewBox="0 -960 960 960"
                  width="28px"
                  fill="currentColor"
                >
                  <path d="M640-160v-280h160v280H640Zm-240 0v-640h160v640H400Zm-240 0v-440h160v440H160Z" />
                </svg>
                <p>Tenha mais controle sobre as viagens.</p>
              </div>
            </div>
            <div className="solucoes-display">
              <div className="display-text">
                <h3>Dashboard intuitivo</h3>
                <p>
                  Acompanhe indicadores de forma rápida e organizada,
                  facilitando a tomada de decisões e o controle das operações
                  corporativas.
                </p>
                <Button variant="primary">
                  Conheça{" "}
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: "18px" }}
                  >
                    arrow_forward
                  </span>
                </Button>
              </div>
              <div className="display-image-container">
                <img src={imgDisplay} alt="display dashboard" />
              </div>
            </div>
          </div>
        </section>

        {/* --- VANTAGENS CARD --- */}
        <section id="vantagens" className="lp-card geral-card">
          <div className="geral-header">
            <span className="tag">Vantagens</span>
            <h2>Por que escolher a Desloca.co?</h2>
          </div>
          <div className="stats-row">
            <div className="stat-card">
              <span className="material-symbols-outlined stat-icon">
                trending_down
              </span>
              <h3>35%</h3>
              <p>Redução de custos</p>
            </div>
            <div className="stat-card">
              <span className="material-symbols-outlined stat-icon">
                groups
              </span>
              <h3>500+</h3>
              <p>Empresas atendidas</p>
            </div>
            <div className="stat-card">
              <span className="material-symbols-outlined stat-icon">
                schedule
              </span>
              <h3>60%+</h3>
              <p>Agilidade nos processos</p>
            </div>
            <div className="stat-card">
              <span className="material-symbols-outlined stat-icon">
                thumb_up
              </span>
              <h3>200+</h3>
              <p>Usuários cadastrados</p>
            </div>
          </div>
          <div className="benefits-grid">
            <div className="benefit-card">
              <span className="material-symbols-outlined benefit-icon">
                insights
              </span>
              <p>
                O Desloca.CO transforma processos descentralizados em uma gestão
                corporativa mais prática e organizada.
              </p>
            </div>
            <div className="benefit-card">
              <span className="material-symbols-outlined benefit-icon">
                insights
              </span>
              <p>
                Empresas ganham mais controle sobre despesas e viagens com
                informações centralizadas em tempo real.
              </p>
            </div>
            <div className="benefit-card">
              <span className="material-symbols-outlined benefit-icon">
                insights
              </span>
              <p>
                Empresas reduzem desperdícios e tomam decisões mais inteligentes
                com uma gestão mais transparente.
              </p>
            </div>
            <div className="benefit-card">
              <span className="material-symbols-outlined benefit-icon">
                insights
              </span>
              <p>
                Com uma interface intuitiva e recursos estratégicos, a
                plataforma otimiza a experiência de todos os usuários.
              </p>
            </div>
          </div>
        </section>

        {/* --- CTA CARD --- */}
        <section className="lp-card cta-card">
          <h2>Pronto para transformar suas viagens corporativas?</h2>
          <p>
            Agende uma demonstração gratuita e descubra como a Desloca.co pode
            simplificar a gestão de viagens da sua empresa.
          </p>
          <div className="cta-actions">
            <Button variant="primary">
              Conheça a plataforma{" "}
              <span
                className="material-symbols-outlined"
                style={{ fontSize: "18px" }}
              >
                arrow_forward
              </span>
            </Button>
            <Button variant="outline" className="btn-cta-outline">
              Entrar em contato
            </Button>
          </div>
        </section>

        {/* --- CONTATO CARD COM FORMULÁRIO DINÂMICO --- */}
        <section id="contato" className="lp-card geral-card contato-card">
          <div className="geral-header">
            <span className="tag">Contato</span>
            <h2>Fale conosco</h2>
            <p>
              Tire suas dúvidas ou solicite uma proposta personalizada para sua
              empresa.
            </p>
          </div>
          <div className="contato-content">
            <form className="contato-form" onSubmit={handleEnviarContato}>
              <div className="form-row-2">
                <div className="form-group-col">
                  <label>Nome</label>
                  <input
                    type="text"
                    name="nome"
                    value={formData.nome}
                    onChange={handleInputChange}
                    placeholder="Seu nome"
                    className="contact-input"
                    required
                  />
                </div>
                <div className="form-group-col">
                  <label>Empresa</label>
                  <input
                    type="text"
                    name="empresa"
                    value={formData.empresa}
                    onChange={handleInputChange}
                    placeholder="Sua empresa"
                    className="contact-input"
                  />
                </div>
              </div>

              <div className="form-group-col">
                <label>Email Corporativo</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="email@empresa.com"
                  className="contact-input"
                  required
                />
              </div>

              <div className="form-group-col">
                <label>Assunto</label>
                <input
                  type="text"
                  name="assunto"
                  value={formData.assunto}
                  onChange={handleInputChange}
                  placeholder="Como podemos ajudar?"
                  className="contact-input"
                />
              </div>

              <div className="form-group-col">
                <label>Mensagem</label>
                <textarea
                  name="mensagem"
                  value={formData.mensagem}
                  onChange={handleInputChange}
                  rows="4"
                  placeholder="Sua mensagem..."
                  className="contact-input textarea-input"
                  required
                ></textarea>
              </div>

              <div className="contato-btn-wrapper">
                <Button
                  variant="primary"
                  type="submit"
                  disabled={statusEnvio !== "ocioso"}
                  style={{
                    backgroundColor:
                      statusEnvio === "sucesso" ? "var(--color-secondary)" : "",
                    borderColor:
                      statusEnvio === "sucesso"
                        ? "var(--color-secondary-light)"
                        : "",
                    transition: "all 0.3s ease",
                  }}
                >
                  {statusEnvio === "ocioso" && "Enviar Mensagem"}
                  {statusEnvio === "enviando" && "Enviando..."}
                  {statusEnvio === "sucesso" && "Mensagem Enviada! ✓"}
                </Button>
              </div>
            </form>

            <div className="contato-info-panel">
              <div className="info-item">
                <div className="info-icon-box">
                  <span className="material-symbols-outlined">mail</span>
                </div>
                <div className="info-text">
                  <h4>Email</h4>
                  <p>contato@desloca.co</p>
                </div>
              </div>
              <div className="info-item">
                <div className="info-icon-box">
                  <span className="material-symbols-outlined">call</span>
                </div>
                <div className="info-text">
                  <h4>Telefone</h4>
                  <p>+55 (11) 9999-9999</p>
                </div>
              </div>
              <div className="info-item">
                <div className="info-icon-box">
                  <span className="material-symbols-outlined">location_on</span>
                </div>
                <div className="info-text">
                  <h4>Endereço</h4>
                  <p>Av. Paulista, 1000 - São Paulo, SP</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* --- FOOTER --- */}
        <footer className="lp-footer">
          <div className="footer-content">
            <div className="footer-brand">
              <img
                src={logoLight}
                alt="Desloca.co"
                className="footer-logo-img"
              />
              <p>
                A plataforma definitiva para simplificar, aprovar e controlar as
                viagens corporativas da sua empresa.
              </p>
              <div className="social-links">
                <a href="#/">
                  <span className="material-symbols-outlined">language</span>
                </a>
                <a href="#/">
                  <span className="material-symbols-outlined">
                    alternate_email
                  </span>
                </a>
                <a href="#/">
                  <span className="material-symbols-outlined">share</span>
                </a>
              </div>
            </div>
            <div className="footer-links-group">
              <div className="footer-col">
                <h4>Produto</h4>
                <ul>
                  <li>
                    <a href="#solucoes">Soluções</a>
                  </li>
                  <li>
                    <a href="#vantagens">Vantagens</a>
                  </li>
                  <li>
                    <a href="#precos">Preços</a>
                  </li>
                </ul>
              </div>
              <div className="footer-col">
                <h4>Empresa</h4>
                <ul>
                  <li>
                    <a href="#sobre">Sobre nós</a>
                  </li>
                  <li>
                    <a href="#contato">Fale Conosco</a>
                  </li>
                  <li>
                    <a href="#carreiras">Carreiras</a>
                  </li>
                </ul>
              </div>
              <div className="footer-col">
                <h4>Legal</h4>
                <ul>
                  <li>
                    <a href="#termos">Termos de Uso</a>
                  </li>
                  <li>
                    <a href="#privacidade">Privacidade</a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2026 Desloca.co. Todos os direitos reservados.</p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default LandingPage;
