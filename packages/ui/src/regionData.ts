/**
 * 地址级联最小省市区样本（对标氚云地址 / EP Cascader）
 * 完整行政区划由宿主注入 props.options 覆盖。
 */
export type RegionNode = {
  label: string
  value: string
  children?: RegionNode[]
}

export const DEFAULT_REGION_OPTIONS: RegionNode[] = [
  {
    label: '北京市',
    value: '110000',
    children: [
      {
        label: '北京市',
        value: '110100',
        children: [
          {
            label: '东城区',
            value: '110101',
            children: [
              { label: '东华门街道', value: '110101001' },
              { label: '景山街道', value: '110101002' },
            ],
          },
          { label: '西城区', value: '110102' },
          { label: '朝阳区', value: '110105' },
          { label: '海淀区', value: '110108' },
        ],
      },
    ],
  },
  {
    label: '上海市',
    value: '310000',
    children: [
      {
        label: '上海市',
        value: '310100',
        children: [
          { label: '黄浦区', value: '310101' },
          { label: '徐汇区', value: '310104' },
          { label: '浦东新区', value: '310115' },
        ],
      },
    ],
  },
  {
    label: '广东省',
    value: '440000',
    children: [
      {
        label: '广州市',
        value: '440100',
        children: [
          { label: '天河区', value: '440106' },
          { label: '越秀区', value: '440104' },
        ],
      },
      {
        label: '深圳市',
        value: '440300',
        children: [
          { label: '南山区', value: '440305' },
          { label: '福田区', value: '440304' },
        ],
      },
    ],
  },
]
