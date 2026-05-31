export interface OrderItem {
  menuItemId: string;
  nameTa: string;
  nameEn: string;
  price: number;
  qty: number;
  category: "VEG" | "EGG";
}
