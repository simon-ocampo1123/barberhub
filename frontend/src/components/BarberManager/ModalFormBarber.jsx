import { useState, useEffect } from "react";
import axios from "axios";
import '../BarberManager/AdminBarbero.css';
import '../BarberManager/ModalFormBarber.css';

const useForm = (initialState) => {
  const [formData, setFormData] = useState(initialState);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData({
      ...formData,
      [name]: files ? files[0] : value, // Manejo de archivos
    });
  };

  return { formData, error, loading, handleChange, setError, setLoading, setFormData };
};

const ModalFormBarber = ({ onClose, onBarberoGuardado, barberoEdit }) => {
  const { formData, error, loading, handleChange, setError, setLoading, setFormData } = useForm({
    nombre: barberoEdit?.nombre || "",
    telefono: barberoEdit?.telefono || "",
    email: barberoEdit?.correo || "",
    password: "",
    confirmarpassword: "",
    descripcion: barberoEdit?.descripcion || "",
    rol: "barbero",
    foto: null,
  });

  useEffect(() => {
    if (barberoEdit) {
      setFormData({
        nombre: barberoEdit.nombre,
        telefono: barberoEdit.telefono,
        email: barberoEdit.correo,
        password: "", // No mostrar la contraseña
        confirmarpassword: "", // No mostrar la confirmación de contraseña
        descripcion: barberoEdit.descripcion,
        rol: "barbero",
        foto: null, // No mostrar la foto actual
      });
    }
  }, [barberoEdit, setFormData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formDataToSend = new FormData();
    formDataToSend.append('nombre', formData.nombre);
    formDataToSend.append('telefono', formData.telefono);
    formDataToSend.append('email', formData.email);
    formDataToSend.append('password', formData.password);
    formDataToSend.append('descripcion', formData.descripcion);
    formDataToSend.append('rol', formData.rol);
    formDataToSend.append('foto', formData.foto);

    try {
      if (barberoEdit) {
        await axios.put(`http://localhost:3001/api/barberos/${barberoEdit.id}`, formDataToSend, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        console.log('Barbero actualizado:', barberoEdit.id);
      } else {
        const response = await axios.post('http://localhost:3001/api/barberos', formDataToSend, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        console.log('Barbero creado:', response.data);
      }

      if (onBarberoGuardado) {
        onBarberoGuardado(); // Recargar la lista de barberos
      }
      alert(barberoEdit ? "Barbero actualizado correctamente" : "Barbero agregado correctamente");
      onClose();
    } catch (error) {
      console.error('Error en la solicitud:', error);
      setError(barberoEdit ? 'Error al actualizar el barbero. Inténtalo de nuevo.' : 'Error al crear el barbero. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>{barberoEdit ? "Editar Barbero" : "Añadir Barbero"}</h2>
        {error && <p className="error">{error}</p>}
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="nombre"
            placeholder="Nombre completo"
            value={formData.nombre}
            onChange={handleChange}
            required
          />
          <input
            type="tel"
            name="telefono"
            placeholder="Número telefónico"
            value={formData.telefono}
            onChange={handleChange}
          />
          <input
            type="email"
            name="email"
            placeholder="Correo electrónico"
            value={formData.email}
            onChange={handleChange}
            required
          />
          {!barberoEdit && (
            <>
              <input
                type="password"
                name="password"
                placeholder="Contraseña"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <input
                type="password"
                name="confirmarpassword"
                placeholder="Confirmar Contraseña"
                value={formData.confirmarpassword}
                onChange={handleChange}
                required
              />
            </>
          )}
          <input
            type="text"
            name="descripcion"
            placeholder="Descripción"
            value={formData.descripcion}
            onChange={handleChange}
            required
          />
          <input
            type="file"
            name="foto"
            accept="image/*"
            onChange={handleChange}
            required={!barberoEdit} // Solo requerido si no estás editando
          />
          <div className="btn-container">
            <button className="btn-añadir-cancelar" type="submit" disabled={loading}>
              {loading ? (barberoEdit ? "Actualizando..." : "Añadiendo...") : (barberoEdit ? "Actualizar" : "Añadir")}
            </button>
            <button className="btn-añadir-cancelar" type="button" onClick={onClose}>
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalFormBarber;