// Material 的即时导航会替换正文，仅在进入解析器页面时初始化。
document$.subscribe(({ body }) => {
  const root = body.querySelector("#y86-decoder")
  if (!root || !root.querySelector(".y86-panel").hidden) return

  const input = root.querySelector("input")
  const buttons = root.querySelectorAll("button")
  const fields = root.querySelector(".y86-fields")
  const [high, low] = fields.querySelectorAll("code")
  const result = root.querySelector(".y86-result")
  const detail = root.querySelector(".y86-detail")

  const registers = [
    "%rax", "%rcx", "%rdx", "%rbx", "%rsp", "%rbp", "%rsi", "%rdi",
    "%r8", "%r9", "%r10", "%r11", "%r12", "%r13", "%r14"
  ]
  // 外层按 icode 索引，内层按 ifun 索引。
  const instructions = [
    ["halt"], ["nop"],
    ["rrmovq", "cmovle", "cmovl", "cmove", "cmovne", "cmovge", "cmovg"],
    ["irmovq"], ["rmmovq"], ["mrmovq"],
    ["addq", "subq", "andq", "xorq"],
    ["jmp", "jle", "jl", "je", "jne", "jge", "jg"],
    ["call"], ["ret"], ["pushq"], ["popq"]
  ]

  const hex = n => "0x" + n.toString(16).toUpperCase()
  const nibble = n => n.toString(2).padStart(4, "0") + " = " + hex(n)

  function show(title, explanation = "") {
    result.textContent = title
    detail.textContent = explanation
  }

  function decode() {
    const raw = input.value.trim()
    fields.hidden = true
    buttons.forEach(button => button.removeAttribute("aria-current"))
    if (!raw) return show("请输入指令字节。")
    const groups = raw.split(/\s+/).map(s => s.replace(/^0x/i, ""))
    if (groups.some(s => !/^(?:[0-9a-f]{2})+$/i.test(s))) {
      return show("每个字节需要两位十六进制数，例如 60 02。")
    }

    const bytes = groups.join("").match(/../g)
    const first = parseInt(bytes[0], 16)
    const icode = first >> 4
    const ifun = first & 15
    buttons[icode].setAttribute("aria-current", "true")
    high.textContent = nibble(icode)
    low.textContent = nibble(ifun)
    fields.hidden = false

    const names = instructions[icode]
    if (!names) {
      return show("INS · 非法 icode", `首字节 ${hex(first)} 的高 4 位为 ${hex(icode)}，超出 0x0 至 0xB。取指到此停止。`)
    }
    const name = names[ifun]
    if (!name) {
      const range = names.length === 1 ? "0x0" : `0x0 至 ${hex(names.length - 1)}`
      return show("未定义的 ifun", `icode = ${hex(icode)} 合法，该类指令的 ifun 应为 ${range}。`)
    }

    const hasReg = [2, 3, 4, 5, 6, 10, 11].includes(icode)
    const hasConstant = [3, 4, 5, 7, 8].includes(icode)
    const length = 1 + (hasReg ? 1 : 0) + (hasConstant ? 8 : 0)
    const notes = [`指令长度 ${length} 字节`]
    let a, b, value
    if (hasReg && bytes.length >= 2) {
      const regByte = parseInt(bytes[1], 16)
      const rA = regByte >> 4
      const rB = regByte & 15
      a = registers[rA]
      b = registers[rB]
      // irmovq 不使用 rA，pushq 和 popq 不使用 rB，空位填 F。
      if ((rA === 15) !== (icode === 3) || (rB === 15) !== (icode === 10 || icode === 11)) {
        const format = icode === 3 ? "F:rB" : icode >= 10 ? "rA:F" : "rA:rB"
        return show(`${name} · 寄存器字节有误`, `应为 ${format}，寄存器编号为 0 至 E，F 表示未使用。`)
      }
      notes.push(`rA = ${hex(rA)}（${a || "未使用"}），rB = ${hex(rB)}（${b || "未使用"}）`)
    }
    if (bytes.length < length) {
      return show(`${name} · 还缺 ${length - bytes.length} 字节`, notes.join("。"))
    }
    if (bytes.length > length) {
      return show(`${name} · 多出 ${bytes.length - length} 字节`, `请只输入这条指令的前 ${length} 字节。`)
    }
    if (hasConstant) {
      // 小端序，保留全部 64 位精度。
      value = hex(BigInt("0x" + bytes.slice(-8).reverse().join("")))
      notes.push(`按小端序读取 valC = ${value}`)
    }

    let operands = ""
    switch (icode) {
      case 2: case 6: operands = ` ${a}, ${b}`; break
      case 3: operands = ` $${value}, ${b}`; break
      case 4: operands = ` ${a}, ${value}(${b})`; break
      case 5: operands = ` ${value}(${b}), ${a}`; break
      case 7: case 8: operands = ` ${value}`; break
      case 10: case 11: operands = ` ${a}`; break
    }
    show(name + operands, notes.join("。") + "。")
  }

  buttons.forEach(button => {
    button.disabled = false
    button.addEventListener("click", () => {
      input.value = button.dataset.bytes
      decode()
    })
  })
  input.addEventListener("input", decode)
  root.querySelector(".y86-panel").hidden = false
  decode()
})
