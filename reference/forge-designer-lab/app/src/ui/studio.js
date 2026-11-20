export const studioKey = Symbol('studio')

/** Naive 纸面内控件主题：对齐氚云蓝与 4px 圆角密度 */
export const themeOverrides = {
  common: {
    primaryColor: '#2D7BFF',
    primaryColorHover: '#4C8EFF',
    primaryColorPressed: '#1B66E5',
    primaryColorSuppl: '#2D7BFF',
    infoColor: '#2D7BFF',
    successColor: '#34C759',
    warningColor: '#FF9500',
    errorColor: '#F54A45',
    borderRadius: '4px',
    borderRadiusSmall: '4px',
    heightMedium: '36px',
    heightSmall: '32px',
    fontSize: '13px',
    fontFamily: '"PingFang SC", "Helvetica Neue", "Segoe UI", sans-serif',
    textColorBase: '#1f2329',
    textColor2: '#646a73',
    textColor3: '#8f959e',
    placeholderColor: '#8f959e',
    borderColor: '#e5e6eb',
    dividerColor: '#e5e6eb',
    hoverColor: '#f2f3f5',
    inputColor: '#ffffff',
  },
  Button: {
    borderRadiusMedium: '4px',
    heightMedium: '32px',
    heightSmall: '28px',
    fontWeightStrong: '560',
  },
  Input: {
    borderRadius: '4px',
    heightMedium: '36px',
    heightSmall: '32px',
  },
  InputNumber: {
    peers: {
      Input: {
        borderRadius: '4px',
        heightMedium: '36px',
      },
    },
  },
  Select: {
    peers: {
      InternalSelection: {
        heightMedium: '36px',
        heightSmall: '32px',
        borderRadius: '4px',
      },
    },
  },
  Form: {
    labelFontSizeTopMedium: '13px',
    labelTextColor: '#646a73',
    feedbackHeightMedium: '18px',
    feedbackPadding: '2px 0 0',
  },
  Tabs: {
    tabTextColorLine: '#8f959e',
    tabTextColorActiveLine: '#2D7BFF',
    tabTextColorHoverLine: '#1f2329',
    barColor: '#2D7BFF',
    tabGapMediumLine: '20px',
    tabPaddingMediumLine: '8px 0',
  },
  Tag: {
    borderRadius: '4px',
  },
  Checkbox: {
    sizeMedium: '16px',
  },
  Switch: {
    railHeightMedium: '20px',
    railWidthMedium: '36px',
    buttonHeightMedium: '16px',
    buttonWidthMedium: '16px',
  },
}
