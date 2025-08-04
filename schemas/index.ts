// Export all schemas
export * from "./user.schema";
export * from "./item.schema";
export * from "./cart.schema";
export * from "./order.schema";
export * from "./restaurant.schema";

// Re-export commonly used types from their respective files
export type {
  UserInput,
  CreateUserInput,
  UpdateUserInput,
  OtpVerificationInput,
  SendOtpInput,
  BlacklistUserInput,
  AdminUserInput,
  UserFilterInput,
  LoginInput,
} from "./user.schema";

export type {
  ItemInput,
  CreateItemInput,
  UpdateItemInput,
  ItemFilterInput,
  ToggleAvailabilityInput,
} from "./item.schema";

export type {
  CartInput,
  CartItemInput,
  CreateCartInput,
  UpdateCartInput,
  AddToCartInput,
  RemoveFromCartInput,
  UpdateCartItemQuantityInput,
  ClearCartInput,
} from "./cart.schema";

export type {
  OrderInput,
  DeliveryBoyInput,
  PaymentInfoInput,
  CreateOrderInput,
  UpdateOrderStatusInput,
  UpdatePaymentStatusInput,
  OrderFilterInput,
  AssignDeliveryBoyInput,
} from "./order.schema";

export type {
  RestaurantInput,
  BankDetailsInput,
  CreateRestaurantInput,
  UpdateRestaurantInput,
  RestaurantFilterInput,
  AddItemsToRestaurantInput,
  RemoveItemsFromRestaurantInput,
  UpdateBankDetailsInput,
  BlacklistRestaurantInput,
} from "./restaurant.schema";
