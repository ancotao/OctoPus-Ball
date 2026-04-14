import type { Store } from '../types';

export const mockStores: Store[] = [
  {
    id: 'store-001',
    brandId: 'brand-001',
    name: '章鱼波波·朝阳旗舰店',
    address: '北京市朝阳区建国路88号',
    phone: '010-88888888',
    status: 'active',
    sports: ['网球', '羽毛球', '篮球', '乒乓球', '高尔夫', '匹克球', '台球'],
    businessHours: '07:00–23:00',
  },
  {
    id: 'store-002',
    brandId: 'brand-001',
    franchiseeId: 'franchise-001',
    name: '章鱼波波·三里屯店',
    address: '北京市朝阳区三里屯路19号',
    phone: '010-77777777',
    status: 'active',
    sports: ['网球', '羽毛球', '篮球', '乒乓球', '匹克球'],
    businessHours: '08:00–22:00',
  },
  {
    id: 'store-003',
    brandId: 'brand-001',
    franchiseeId: 'franchise-002',
    name: '章鱼波波·望京店',
    address: '北京市朝阳区望京街10号',
    phone: '010-66666666',
    status: 'suspended',
    sports: ['网球', '羽毛球', '乒乓球'],
    businessHours: '暂停营业',
  },
];
