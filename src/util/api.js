export const fetchDollarRate = async () => {
  try {
    const response = await fetch('https://ve.dolarapi.com/v1/dolares/oficial');
    if (!response.ok) throw new Error('Error al obtener la tasa');
    const data = await response.json();
    // Retorna el promedio (valor del dólar en Bs)
    return data.promedio || 40.0;
  } catch (error) {
    console.error('Fallo al consultar API del dólar, usando tasa de respaldo:', error);
    return 40.0; // Tasa de respaldo si no hay internet o cae la API
  }
};