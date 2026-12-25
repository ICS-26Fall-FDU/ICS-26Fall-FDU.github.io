# Y86-64 指令编码解析器

取指时，先看 PC 指向的**首字节**。高 4 位是指令代码 `icode`，决定指令类型；低 4 位是功能代码 `ifun`，区分同一类型下的具体操作。例如，`60 02` 和 `61 02` 的 `icode` 都是 `0x6`（`OPq`），但前者是加法（`addq`），后者是减法（`subq`）。

本项目的合法 `icode` 为 **`0x0` 至 `0xB`**，共 12 类。下表列出了高 4 位的全部取值。

<div class="y86" id="y86-decoder">
  <div class="y86-map" role="group" aria-label="icode 与指令类型">
    <button disabled data-bytes="00">0x0 停机<code>halt</code></button>
    <button disabled data-bytes="10">0x1 空操作<code>nop</code></button>
    <button disabled data-bytes="20 02">0x2 寄存器传送<code>rrmovq / cmovXX</code></button>
    <button disabled data-bytes="30 F2 0A 00 00 00 00 00 00 00">0x3 立即数传送<code>irmovq</code></button>
    <button disabled data-bytes="40 03 08 00 00 00 00 00 00 00">0x4 写内存<code>rmmovq</code></button>
    <button disabled data-bytes="50 03 08 00 00 00 00 00 00 00">0x5 读内存<code>mrmovq</code></button>
    <button disabled data-bytes="60 02">0x6 算术与逻辑<code>OPq</code></button>
    <button disabled data-bytes="74 20 00 00 00 00 00 00 00">0x7 跳转<code>jXX</code></button>
    <button disabled data-bytes="80 20 00 00 00 00 00 00 00">0x8 调用<code>call</code></button>
    <button disabled data-bytes="90">0x9 返回<code>ret</code></button>
    <button disabled data-bytes="A0 0F">0xA 压栈<code>pushq</code></button>
    <button disabled data-bytes="B0 0F">0xB 弹栈<code>popq</code></button>
    <button disabled data-bytes="C0">0xC 非法<code>INS</code></button>
    <button disabled data-bytes="D0">0xD 非法<code>INS</code></button>
    <button disabled data-bytes="E0">0xE 非法<code>INS</code></button>
    <button disabled data-bytes="FF">0xF 非法<code>INS</code></button>
  </div>
  <div class="y86-panel" hidden>
    <label for="y86-bytes">机器码</label>
    <div id="y86-hint">点击上表载入示例，或输入一条指令的十六进制字节，空格可省略。</div>
    <input id="y86-bytes" value="60 02" aria-describedby="y86-hint" spellcheck="false" autocomplete="off">
    <div role="status" aria-atomic="true">
      <div class="y86-fields" hidden>
        <span>高 4 位 · icode<code></code></span>
        <span>低 4 位 · ifun<code></code></span>
      </div>
      <strong class="y86-result"></strong>
      <div class="y86-detail"></div>
    </div>
  </div>
</div>

[返回 PJ 的异常与机器状态说明](pj.md#stat)
