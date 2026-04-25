import axios from 'axios';

const BASE_URL = 'https://world.openfoodfacts.org/api/v0/product';

export async function lookupBarcode(barcode) {
  try {
    const response = await axios.get(`${BASE_URL}/${barcode}.json`);
    const { status, product } = response.data;

    if (status === 0) {
      return { found: false };
    }

    return {
      found: true,
      name: product.product_name || 'Unknown Product',
      brand: product.brands || 'Unknown Brand',
      ingredients: product.ingredients_text || '',
      ingredientsList: product.ingredients || [],
      categories: product.categories || '',
      imageUrl: product.image_url || null,
      nutriScore: product.nutriscore_grade || null,
      ecoScore: product.ecoscore_grade || null,
      labels: product.labels || '',
      countries: product.countries || '',
    };
  } catch (error) {
    throw new Error('Failed to fetch product data: ' + error.message);
  }
}