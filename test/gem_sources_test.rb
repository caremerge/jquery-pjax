require "bundler"
require "minitest/autorun"

# script/bootstrap installs these gems for contributors and CI, so every
# source must be fetched over TLS.
class GemSourcesTest < Minitest::Test
  ROOT = File.expand_path("../..", __FILE__)
  GEMFILE = File.join(ROOT, "Gemfile")
  LOCKFILE = File.join(ROOT, "Gemfile.lock")

  def test_gemfile_sources_use_https
    definition = Bundler::Dsl.evaluate(GEMFILE, LOCKFILE, {})
    remotes = definition.sources.rubygems_sources.flat_map(&:remotes)

    refute_empty remotes
    remotes.each { |uri| assert_equal "https", uri.scheme, "Gemfile source #{uri}" }
  end

  def test_lockfile_remotes_use_https
    lockfile = Bundler::LockfileParser.new(File.read(LOCKFILE))
    remotes = lockfile.sources.grep(Bundler::Source::Rubygems).flat_map(&:remotes)

    refute_empty remotes
    remotes.each { |uri| assert_equal "https", uri.scheme, "Gemfile.lock remote #{uri}" }
  end
end
