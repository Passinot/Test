import { NavigatorScreenParams } from '@react-navigation/native';

export type ConsultationStackParamList = {
  DoctorList: undefined;
  DoctorDetail: { doctorId: string };
  UpcomingBookings: undefined;
};

export type ShopStackParamList = {
  ProductList: undefined;
  ProductDetail: { productId: string };
  Cart: undefined;
  Wishlist: undefined;
  Checkout: undefined;
};

export type RootTabParamList = {
  Consultation: NavigatorScreenParams<ConsultationStackParamList>;
  Shop: NavigatorScreenParams<ShopStackParamList>;
  Records: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootTabParamList {}
  }
}
