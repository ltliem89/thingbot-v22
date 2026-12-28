import { cc } from "bun:ffi"
import { test, expect } from "bun:test"
import { join } from "node:path"

function build(auto=false,climb=true) {
  return cc({
    source: join(import.meta.dir,"boc.c"),
    flags: "-std=c99"+(auto?" -DAUTO_STOP=1":"")+(climb?" -DCLIMB_ENABLED=1":""),
    symbols: {
      reset_robot: {args:["i32"],returns:"void"},
      tick: {args:["i32","int","i32","int"],returns:"void"},
      get_value: {args:["int"],returns:"double"},
      frame: {args:["int","int"],returns:"int"},
    }
  }).symbols
}
const normal=build(), timed=build(true), locked=build(false,false)
let api=normal, now=0
const read=(i:number)=>api.get_value(i)
const motors=()=>[0,1,2,3].map(read)
const stopped=()=>expect(motors()).toEqual([0,0,0,0])
const select=1,l3=2,r3=4,start=8,up=16,right=32,down=64,left=128,
  l2=256,r2=512,l1=1024,r1=2048,tri=4096,circle=8192,x=16384,square=32768
// Truyền nguyên mẫu bit qua i32 để Bun trên Windows giữ cả bit cao.
function step(ms=10,k=0,y=128,t=128,link=0,lx=128,ry=128) {
  now=(now+ms)>>>0
  api.tick(now|0,k,(y|(t<<8)|(lx<<16)|(ry<<24)),link)
}
function run(ms:number,k=0,y=128,t=128) {
  while(ms>0) {const d=Math.min(10,ms); step(d,k,y,t); ms-=d}
}
function init(base=0,auto=false) {
  api=auto?timed:normal
  now=base>>>0
  api.reset_robot(now|0)
}
function arm(base=0,auto=false) {
  init(base,auto)
  step(10000)
  run(290)
  step(10,start)
  expect(read(9)).toBe(2)
}
test("Nhận dạng đầu thu, analog và khung hỏng",()=>{
  expect(normal.frame(255,255)).toBe(1)
  expect(normal.frame(0x41,90)).toBe(2)
  expect(normal.frame(0x73,0)).toBe(3)
  for(const id of [0x73,0x79]) expect(normal.frame(id,90)).toBe(0)
})
test("Khởi động, cần lệch, giữ Start và biên 300 ms",()=>{
  init(0xfffff000)
  step(9999,start|r1,0)
  stopped()
  expect(read(9)).toBe(0)
  step(1,0,0)
  run(400,start,0)
  step(10,0,128,128,0,0)
  step(10)
  run(289)
  step(10,start)
  expect(read(9)).toBe(1)
  run(400,start)
  stopped()
  expect(read(9)).toBe(1)
  step()
  step(10,start)
  expect(read(9)).toBe(2)
})
test("Đứt sóng qua tràn 32 bit, gói đến muộn, khóa và Start mới",()=>{
  for(const link of [1,2,3,4,0]) {
    arm(2**32-10440)
    run(100,r1,0)
    expect(read(2)).toBeGreaterThan(0)
    if(link) {step(150,0,128,128,link); expect(read(9)).toBe(2)}
    step(link?1:151,start,128,128,link)
    stopped()
    expect(read(9)).toBe(3)
    run(400,start)
    expect(read(9)).toBe(3)
    step()
    step(10,start)
    expect(read(9)).toBe(2)
    step(10,select|r1,0)
    stopped()
    expect(read(9)).toBe(3)
  }
})
test("Vùng chết hai ngưỡng, tăng giảm tốc, qua 0 và quay",()=>{
  arm()
  step(10,0,118)
  stopped()
  step(10,0,117)
  expect(read(0)).toBeCloseTo(.02)
  step(10,0,119)
  expect(read(0)).toBeCloseTo(.04)
  run(30,0,121)
  stopped()
  run(500,0,0)
  expect(read(0)).toBeCloseTo(1)
  step(100,0,255)
  expect(read(0)).toBeCloseTo(.7)
  run(240,0,255)
  stopped()
  step(10,0,255)
  expect(read(1)).toBeCloseTo(-.02)
  run(500,l1,128,255)
  expect(read(0)).toBeCloseTo(.12+.88*.15)
  expect(read(1)).toBeCloseTo(-read(0))
  run(1000,0,0,255)
  expect(read(0)).toBe(1)
  expect(read(1)).toBe(0)
})
test("Gỡ kẹt chỉ 500 ms mỗi lần bấm X",()=>{
  arm()
  step(10,r1|x)
  run(499,r1|x)
  expect(read(2)).toBeLessThan(0)
  step(1,r1|x)
  expect(read(2)).toBe(0)
  run(600,r1|x)
  expect(read(2)).toBe(0)
  step(10,r1)
  expect(read(2)).toBeGreaterThan(0)
  step(10,r1|x)
  expect(read(2)).toBeLessThan(0)
  step(10,x)
  stopped()
})
test("Xả khi đã mở và đứng yên, giữ nút chỉ một chu kỳ",()=>{
  arm()
  step(10,r2)
  expect(read(6)).toBe(130)
  step(10,left)
  run(2500,r2)
  expect(read(4)).toBe(168)
  expect(read(6)).toBe(130)
  run(500,0,0)
  step(10,r2,0)
  expect(read(6)).toBe(130)
  run(600)
  step(10,r2)
  let drops=0
  for(let i=0;i<250;i++){
    const before=read(6)
    step(10,r2,0)
    if(read(6)===50 && before!==50) drops++
    if(i<100) stopped()
  }
  expect(drops).toBe(1)
  expect(read(6)).toBe(130)
  run(700)
  run(300,r2)
  expect(read(6)).toBeLessThan(130)
  step(10,select)
  run(700)
  expect(read(6)).toBe(130)
  stopped()
})
test("Các mức máng và L3, chặn leo khi mở hoặc đang gập",()=>{
  arm()
  for(const [key,deg] of [[left,168],[up,162],[right,136],[down,128]]) {
    run(2500,key)
    expect(read(4)).toBe(deg)
  }
  run(300,l2|up)
  stopped()
  step(10,l3)
  run(300,l2|up)
  stopped()
  run(2000,l2|up)
  expect(read(4)).toBe(10)
  expect(read(3)).toBeGreaterThan(0)
  step()
  stopped()
})
test("Tời chỉ cuốn, khóa khi lái, thu bóng hoặc tay cờ chuyển động",()=>{
  arm()
  const k=l2|up
  run(200,k,0)
  expect(read(3)).toBe(0)
  run(600,k|r1)
  expect(read(3)).toBe(0)
  step(10,k)
  expect(read(3)).toBeGreaterThan(0)
  step(10,k|tri)
  expect(read(3)).toBe(0)
  run(1900,k)
  stopped()
  run(400,k)
  expect(read(3)).toBeGreaterThan(0)
  step(10,select)
  stopped()
})
test("Nhả cóc đủ một giây liên tục, buông và mất sóng đều khóa",()=>{
  arm()
  const k=l2|r3|down
  run(1200,l2|down)
  run(900,k)
  step(10,l2|r3)
  run(999,k)
  expect(read(8)).toBe(90)
  stopped()
  step(10,k)
  let wound=0
  while(read(8)===90 && wound<2000) {step(10,k); wound+=10; if(read(8)===90) expect(read(3)).toBeGreaterThan(0)}
  expect(wound).toBeGreaterThanOrEqual(500)
  while(read(8)!==75.5 && wound<4000) {expect(read(3)).toBeGreaterThan(0); step(10,k); wound+=10}
  run(300,k)
  expect(read(8)).toBe(75.5)
  stopped()
  step(10,l2|up)
  stopped()
  run(600)
  expect(read(8)).toBe(90)
  run(2500,k)
  expect(read(8)).toBe(75.5)
  step(151,0,128,128,4)
  stopped()
  run(500)
  expect(read(8)).toBe(90)
  expect(read(9)).toBe(3)
})
test("MG996R tuần tự và giới hạn bước, Select giữ máng, tay và kẹp",()=>{
  arm()
  step(10,circle)
  expect(read(5)).toBe(115)
  for(let i=0;i<500;i++){
    const old=[4,7,8].map(read)
    step(10,left|tri)
    const delta=[4,7,8].map((j,n)=>Math.abs(read(j)-old[n]))
    expect(delta.filter(Boolean).length).toBeLessThanOrEqual(1)
    expect(Math.max(...delta)).toBeLessThanOrEqual(.901)
  }
  expect(read(7)).toBeCloseTo(22.6)
  run(600,circle)
  expect(read(5)).toBe(115)
  run(600,l1|tri)
  expect(read(7)).toBeCloseTo(9.9)
  run(600,circle)
  expect(read(5)).toBe(65)
  run(600,square)
  expect(read(5)).toBe(115)
  run(300,l3|tri)
  const pos=[4,5,7].map(read)
  step(10,select)
  run(2000)
  expect([4,5,7].map(read)).toEqual(pos)
  stopped()
})
test("Đồng hồ qua tràn, không đặt lại, hai còi, tùy chọn 180 giây",()=>{
  for(const auto of [false,true]) {
    arm(2**32-50000,auto)
    step(10,select)
    run(390)
    step(10,start)
    run(130000-410-1)
    expect(read(10)).toBe(0)
    step(1)
    expect(read(10)).toBe(1)
    run(600)
    expect(read(10)).toBe(0)
    run(19400)
    expect(read(10)).toBe(1)
    run(29999,r1,0)
    expect(read(9)).toBe(2)
    step(1,r1,0)
    expect(read(9)).toBe(auto?3:2)
    if(auto) {stopped(); run(500); step(10,start); expect(read(9)).toBe(3)}
  }
})
test("Không bắt đầu nhả cóc bằng mẫu cũ, Select hủy nhả",()=>{
  arm(2**32-11000)
  const k=l2|r3|down
  step(10,k)
  run(990,k)
  step(20,0,128,128,4)
  expect(read(8)).toBe(90)
  stopped()
  run(560,k)
  expect(read(8)).toBeLessThan(90)
  step(10,select)
  run(500)
  stopped()
  expect(read(8)).toBe(90)
})
test("Gói lỗi ngắt đếm giữa cần, mất gói khi đang cuốn tời",()=>{
  init()
  step(10000)
  run(280)
  step(10,0,128,128,2)
  step(20,start)
  expect(read(9)).toBe(1)
  run(300)
  step(10,start)
  run(200,l2|up)
  expect(read(3)).toBeGreaterThan(0)
  step(151,0,128,128,4)
  expect(read(9)).toBe(3)
  stopped()
})
test("Tay cờ: gập, đưa tới, cắm, từ cắm luôn nâng trước",()=>{
  arm()
  expect(read(7)).toBeCloseTo(170.1)
  run(300,l1|tri)
  expect(read(7)).toBeCloseTo(170.1)
  step()
  run(3000,tri)
  expect(read(7)).toBeCloseTo(22.6)
  step()
  run(1000,l1|tri)
  expect(read(7)).toBeCloseTo(9.9)
  step()
  run(3000,tri)
  expect(read(7)).toBeCloseTo(22.6)
  step()
  run(3000,tri)
  expect(read(7)).toBeCloseTo(170.1)
})
test("Bản mặc định khóa leo: tời và cóc không chạy",()=>{
  init()
  api=locked
  api.reset_robot(0)
  step(10000)
  run(290)
  step(10,start)
  expect(read(9)).toBe(2)
  for(const k of [l2|up,l2|r3|down]) for(let i=0;i<300;i++) {
    step(10,k)
    expect(read(3)).toBe(0)
    expect(read(8)).toBe(90)
  }
})
