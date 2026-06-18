import api from '../api/axios.instance.js';


export async function getRamosFolhas(datasetId){

  const response =
    await api.get(
      `/datasets/${datasetId}/ramos-folhas`
    );


  return response.data;

}