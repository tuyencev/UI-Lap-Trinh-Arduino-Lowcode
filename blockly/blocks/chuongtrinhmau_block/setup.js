Blockly.Blocks['declare_and_loop_delay_time'] = {
  init: function () {
      this.appendDummyInput()
        .appendField("Tạo biến delay[i] / time[i]");
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(200);
    this.setTooltip("Tạo mảng time[100], delay[100] và thực hiện cập nhật mỗi 1ms");
  }
};

Blockly.Blocks['set_time_index'] = {
  init: function () {
    this.appendDummyInput()
        .appendField("set time[")
        .appendField(new Blockly.FieldNumber(0, 0, 99), "INDEX")
        .appendField("] =")
        .appendField(new Blockly.FieldNumber(0, 0, 255), "VALUE");
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(200);
    this.setTooltip("Set time[i] = x");
  }
};

Blockly.Arduino['set_time_index'] = function (block) {
  const index = block.getFieldValue('INDEX');
  const value = block.getFieldValue('VALUE');
  return `time_t[${index}] = ${value};\n`;
};
