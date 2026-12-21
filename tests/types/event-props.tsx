/** @jsxImportSource vue */
import { YmButton, YmCalendar, YmSwiper, type ButtonProps, type SwiperChangeSource, type SwiperProps } from '../../src'

const button: ButtonProps = {
  href: '#delivery',
  target: '_self',
  'data-source': 'order',
  onClick: event => event.preventDefault(),
}
const swiper: SwiperProps = {
  onChange: (index, { source }) => savePage(index, source),
}
declare function savePage(index: number, source: SwiperChangeSource): void

const link = <YmButton {...button} aria-label="查看订单" onClick={event => event.preventDefault()} />
const slides = <YmSwiper {...swiper} onChange={(index, context) => savePage(index, context.source)} />
const month = <YmCalendar onMonthChange={value => value.toUpperCase()} />

// @ts-expect-error 点击回调应收到鼠标事件。
const badButton: ButtonProps = { onClick: (n: number) => n }
// @ts-expect-error 轮播的首个参数是下标。
const badSwiper = <YmSwiper onChange={(index: string) => index} />
// @ts-expect-error 翻月事件返回年月字符串。
const badMonth = <YmCalendar onMonthChange={(month: number) => month} />

void [link, slides, month, badButton, badSwiper, badMonth]
