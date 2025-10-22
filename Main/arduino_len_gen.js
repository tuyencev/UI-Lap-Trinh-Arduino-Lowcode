if (!Blockly.Arduino) {
  Blockly.Arduino = new Blockly.Generator('Arduino');
}
Blockly.Arduino['led_on_delay'] = function (block) {
  const pin = block.getFieldValue('PIN');
  const onTime = block.getFieldValue('ONTIME');
  const offTime = block.getFieldValue('OFFTIME');
  const id = `pin${pin}`;

  // Setup OUTPUT
  Blockly.Arduino.addSetup(`pin_mode_${pin}`, `pinMode(${pin}, OUTPUT);`, true);

  // Khai báo biến toàn cục nếu chưa có
 Blockly.Arduino.definitions_[`state_${id}`] = `bool state_${id} = false;`;
  Blockly.Arduino.definitions_[`lastToggle_${id}`] = `unsigned long lastToggle_${id} = 0;`;
  Blockly.Arduino.definitions_[`interval_${id}`] =
    `unsigned long intervalOn_${id} = ${onTime};\nunsigned long intervalOff_${id} = ${offTime};`;

  // Sinh code cho loop
  const code = `
if (millis() - lastToggle_${id} >= (state_${id} ? intervalOn_${id} : intervalOff_${id})) {
  state_${id} = !state_${id};
  digitalWrite(${pin}, state_${id} ? HIGH : LOW);
  lastToggle_${id} = millis();
}
`;
  return code;
};
