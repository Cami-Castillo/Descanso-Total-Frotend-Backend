
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import Navbar from '../src/components/Navbar.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe('Componente Navbar', () => {
  let contenedor;
  let root;

  beforeEach(() => {
    contenedor = document.createElement('div');
    document.body.appendChild(contenedor);
    root = createRoot(contenedor);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });

    contenedor.remove();
  });

  it('muestra los enlaces de navegación', async () => {
    await act(async () => {
      root.render(<Navbar user={{nombre: "Ana", rol: "CLIENTE"}} />);
    });

    expect(contenedor.textContent).toContain('Inicio');
    expect(contenedor.textContent).toContain('Habitaciones');
    expect(contenedor.textContent).toContain('Reservar');
  });

  it('abre el menú Mi cuenta al hacer clic', async () => {
    await act(async () => {
      root.render(<Navbar user={{nombre: "Ana", rol: "CLIENTE"}} />);
    });

    const boton = contenedor.querySelector(
      'button[aria-controls="menuCuenta"]'
    );

    await act(async () => {
      boton.click();
    });

    expect(boton.getAttribute('aria-expanded')).toBe('true');
    expect(
      contenedor.querySelector('#menuCuenta').classList.contains('show')
    ).toBe(true);
  });

  it('cierra el menú Mi cuenta al hacer otro clic', async () => {
    await act(async () => {
      root.render(<Navbar user={{nombre: "Ana", rol: "CLIENTE"}} />);
    });

    const boton = contenedor.querySelector(
      'button[aria-controls="menuCuenta"]'
    );

    await act(async () => {
      boton.click();
    });

    expect(boton.getAttribute('aria-expanded')).toBe('true');

    await act(async () => {
      boton.click();
    });

    expect(boton.getAttribute('aria-expanded')).toBe('false');
    expect(
      contenedor.querySelector('#menuCuenta').classList.contains('show')
    ).toBe(false);
  });

  it('abre el menú principal al presionar el botón móvil', async () => {
    await act(async () => {
      root.render(<Navbar user={{nombre: "Ana", rol: "CLIENTE"}} />);
    });

    const boton = contenedor.querySelector('.navbar-toggler');

    await act(async () => {
      boton.click();
    });

    expect(boton.getAttribute('aria-expanded')).toBe('true');
    expect(
      contenedor.querySelector('.navbar-collapse').classList.contains('show')
    ).toBe(true);
  });

  
    
    it('cierra los menús al seleccionar un enlace', async () => {
    await act(async () => {
        root.render(<Navbar user={{nombre: "Ana", rol: "CLIENTE"}} />);
    });

    const boton = contenedor.querySelector(
        'button[aria-controls="menuCuenta"]'
    );

    await act(async () => {
        boton.click();
    });

    expect(boton.getAttribute('aria-expanded')).toBe('true');

    const enlace = contenedor.querySelector(
        'a[href="/mi-cuenta"]'
    );

    const evitarNavegacion = (evento) => evento.preventDefault();
    enlace.addEventListener('click', evitarNavegacion);

    await act(async () => {
        enlace.click();
    });

    expect(boton.getAttribute('aria-expanded')).toBe('false');

    enlace.removeEventListener('click', evitarNavegacion);
    });


});
