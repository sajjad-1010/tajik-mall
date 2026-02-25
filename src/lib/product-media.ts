const PRODUCT_IMAGE_BY_ID: Record<string, string> = {
  prd_rice: "/products/Premium%20Tajik%20Rice.jpg",
  prd_honey: "/products/Natural%20Mountain%20Honey.jpg",
  prd_pasta: "/products/pasta.jpg",
  prd_tea: "/products/Black%20Tea.jpg",
  prd_flour: "/products/All-Purpose%20Flour.png",
  prd_lentils: "/products/lentils.jpg",
  prd_olive_oil: "/products/Extra%20Virgin%20Olive%20Oil.jpg",
  prd_dates: "/products/Premium%20Dates.jpg",
  prd_chickpeas: "/products/chickpeas.jpg",
  prd_jam: "/products/Apricot%20Jam.jpg",
  prd_detergent: "/products/Laundry%20Detergent.jpg",
  prd_towel: "/products/Kitchen%20Paper%20Towels.jpg",
  prd_trash_bag: "/products/Heavy-Duty%20Trash%20Bags.jpg",
  prd_glass_cleaner: "/products/Glass%20Cleaner%20Spray.jpg",
  prd_dish_soap: "/products/Dishwashing%20Liquid.jpg",
  prd_sponges: "/products/Kitchen%20Sponges.jpg",
  prd_floor_cleaner: "/products/Floor%20Cleaner.jpg",
  prd_storage_box: "/products/storage-box.jpg",
  prd_air_freshener: "/products/Air%20Freshener%20Spray.jpg",
  prd_bath_tissue: "/products/Bath%20Tissue.png",
  prd_mouse: "/products/Premium%20Tajik%20Rice.jpg",
  prd_keyboard: "/products/pasta.jpg",
  prd_monitor: "/products/Laundry%20Detergent.jpg",
};

export function getProductImageById(productId: string | null | undefined) {
  if (!productId) {
    return "/products/Premium%20Tajik%20Rice.jpg";
  }

  return PRODUCT_IMAGE_BY_ID[productId] || "/products/Premium%20Tajik%20Rice.jpg";
}
