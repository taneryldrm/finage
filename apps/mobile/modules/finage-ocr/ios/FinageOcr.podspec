Pod::Spec.new do |s|
  s.name           = 'FinageOcr'
  s.version        = '1.0.0'
  s.summary        = 'On-device OCR for Finage (Apple Vision)'
  s.author         = 'Finage'
  s.homepage       = 'https://finage.com'
  s.license        = 'UNLICENSED'
  s.platforms      = { :ios => '16.0' }
  s.source         = { git: '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '**/*.swift'
  s.swift_version = '5.9'
end
