import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import bgImage from '../../assets/Imagem_Login.jpg'; 

import { FormField } from '../../shared/components/FormField';
import { authService } from '../../shared/services/authService';

export default function RegisterFormComponent(props) {
  const [formData, setFormData] = useState({
    nome: "",
    telefone: "",
    cep: "",
    numero: "",
    foto: null
  });
  const [fotoPreview, setFotoPreview] = useState(null);
  
  const navigate = useNavigate();

  useEffect(() => {
    // Mesmo endereço do back definido em VITE_API_URL (.env); o login do Google começa nele
    window.location = import.meta.env.VITE_API_URL || "https://o3l1ibqnmb.execute-api.us-east-1.amazonaws.com/helptec";  // BACK URL
  },[])

  return(
    <div>

    </div>
  )
}
